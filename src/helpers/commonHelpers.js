var crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');
const generator = require('generate-password');
const puppeteer = require('puppeteer');

import Hashids from "hashids";
import jwt from "jsonwebtoken";
import commonConstants from "~/constants/commonConstants";
import folderConstants from "~/constants/folderConstants";
import responseCodeConstant from "~/constants/responseCodeConstant";
import DateTimeUtil from "~/utils/DateTimeUtil";
const cache = global.jwtVerifyTokenCacheInstance; // Access the global cache instance

class commonHelpers {

    constructor({AzureKeyVault, JwtAuthSecurity}) {
        this.hashidObj = new Hashids("", 6);
        this.AzureKeyVault = AzureKeyVault;
        this.JwtAuthSecurity = JwtAuthSecurity;
    }

// get token expire time
async getTokenExpireTime(token) {
    //verify token to get token payload
    const tokenPayload = await this.verifyJwtTokenData(token);

    // Convert expiration timestamp to a Date object
    const expirationDate = new Date(tokenPayload.exp * 1000); //Convert seconds into milliseconds
    const tokenExpireDate = expirationDate.toISOString();

    // Calculate remaining time in minutes until expiration
    const currentTimeInSeconds = Math.floor(Date.now() / 1000); // Current time in seconds
    const remainingTimeInSeconds = tokenPayload.exp - currentTimeInSeconds; // remaining time in seconds
    const tokenExpireMinutes = Math.round(remainingTimeInSeconds / 60, 2); // Convert seconds in minutes

    return {
        "tokenExpireDateTime": tokenExpireDate,
        "tokenExpireMinutes": tokenExpireMinutes
    }
}

// Get a encrypted string.
encrypt (text) {
    return this.hashidObj.encode(text);
}

// Get a decrypted string.
decrypt (text) {
    const output = this.hashidObj.decode(text);
    return output.length === 0 ? 0 : output[0]
};

// get random number between 1000 to 9999
getOtp () {

    // set minimum and maximum range
    const range = { min: 1000, max: 9999 },
        delta = range.max - range.min;

    // get random number using math function
    var randomNumber = Math.round(range.min + Math.random() * delta);

    return randomNumber;
}

/**
 * prepare login response and generate access and refresh token
 * @param {*} userData 
 * @param {*} appType set from route
 * @returns login response
 */
async getLoginResponse(userData, appType) {
    const {
        id, fullname, email, signup_type, user_image_relative_path, user_type, device_id, address, latitude, longitude, organization_id, role, notification_enable, language
    } = userData;

    // encrypt the user id
    const encryptUserId = this.encrypt(id)

    // prepare response
    let response = {
        'fullname': fullname,
        'email': email,
        'signup_type': signup_type,
        'profile_img_filename': user_image_relative_path === null ? folderConstants.DEFAULT.USERS_DEFAULT_IMAGE : user_image_relative_path,
        'notification_status': notification_enable,
        'language': language
    };

    //prepare token data with common keys 
    let tokenData = {
        "user_id": encryptUserId,
        "user_type": user_type,
        "device_id": device_id,
        "app_type": appType,
    };
    
    if (user_type === commonConstants.USER_TYPE.ORGANIZER || user_type === commonConstants.USER_TYPE.SCANNER) {
        response.role = role;
        // encrypt the organization id
        let organization_id_enc = this.encrypt(organization_id);
        response.organization_id = organization_id_enc;
        tokenData.organization_id = organization_id_enc;
    }

    if (appType === commonConstants.USER_TYPE.CUSTOMER) {
        // below fields set only for customer response.
        response.address =  address,
        response.latitude =  latitude,
        response.longitude =  longitude,
        response.ticket_hold_minutes = process.env.TICKET_HOLDING_MINUTES
    }


    // genrate access token using jwt token liabrary
    const token = await this.JwtAuthSecurity.generateJwtToken(tokenData);
    if (token.error) {
        return false;
    }
    response.token = token;

    // getting token expire time
    const tokenExpireTime = await this.getTokenExpireTime(token);
    response.token_expire_time = tokenExpireTime;

    // generating refresh token for long term
    const refreshTokenData = {
        "user_id": encryptUserId,
        "device_id": device_id,
        "app_type": appType,
        "is_refresh_token": true
    }

    // pass token data and true to select refresh token expire time 
    const refreshToken = await this.JwtAuthSecurity.generateJwtToken(refreshTokenData, true);
    if (refreshToken.error) {
        return false;
    }
    response.refresh_token = refreshToken;

    // return authentication response
    return response;
}

async verifyJwtTokenData(tokenData) {
    try {
        const util = require('util'),
        verifyJwt = util.promisify(jwt.verify);
        // get jwt-secret-key from azure KeyVault
        const jwtSecretKey = await this.AzureKeyVault.getKeyVaultValue(commonConstants.JWT_SECRET_KEY);

        return await verifyJwt(tokenData, jwtSecretKey);
    } catch (error) {
        return false;
    }
}

async isValidJson(jsonData) {

    try {
        JSON.parse(jsonData)
        return true;
    } catch (e) {
        return false;
    }
}


async getAdminLoginResponse(userData) {
    userData.id = this.encrypt(userData.id)

    userData.profile_img_relative_path = userData.profile_img_relative_path ? `${userData.profile_img_relative_path}` : folderConstants.DEFAULT.ADMIN_DEFAULT_IMAGE;

    // genrate access token using jwt token liabrary
    const token = await this.JwtAuthSecurity.generateJwtToken({ "admin": true, "admin_id": userData.id, "admin_type": userData.admin_type, 'role': userData.role, "device_id": userData.device_id });

    if (token.error) {
        return false;
    }

    // getting token expire time
    const tokenExpireTime = await this.getTokenExpireTime(token);

    return {
        'full_name': userData.fullname,
        'email': userData.email,
        'profile_img_relative_path': userData.profile_img_relative_path,
        'token': token,
        'token_expire_time': tokenExpireTime,
        'role': userData.role
    };
}

// Helper function to generate a 32-byte key from a secret key
generateKeyFromSecretKey(secretKey) {
    return crypto.pbkdf2Sync(secretKey, '', 100000, 32, 'sha256');
}

// Helper function to encrypt a message using a secret key
async customEncrypt(value) {
    try {
        // get encryption key from azure KeyVault
        const encryptionSecretKey = await this.AzureKeyVault.getKeyVaultValue(commonConstants.ENCRYPTION.SECRET_KEY);

        if (!encryptionSecretKey) {
            throw new Error(`Encryption secret key is not set in the cache.`);
        }

        const iv = crypto.randomBytes(16); // Initialization Vector
        const key = this.generateKeyFromSecretKey(encryptionSecretKey);

        const cipher = crypto.createCipheriv(commonConstants.ENCRYPTION.ALGORITHM, key, iv);
        let encrypted = cipher.update(value, 'utf-8', commonConstants.HEX);
        encrypted += cipher.final(commonConstants.HEX);
        return iv.toString(commonConstants.HEX) + encrypted;
    } catch (error) {
        throw new Error('Encryption failed: ' + error.message);
    }
}

// Helper function to decrypt an encrypted message using a secret key
async customDecrypt(encryptedValue) {
    try {
        // get encryption key from azure KeyVault
        const encryptionSecretKey = await this.AzureKeyVault.getKeyVaultValue(commonConstants.ENCRYPTION.SECRET_KEY);

        if (!encryptionSecretKey) {
            throw new Error(`Encryption secret key is not set in the cache.`);
        }

        const iv = Buffer.from(encryptedValue.slice(0, 32), commonConstants.HEX); // Get IV from the first 32 characters
        const encryptedText = encryptedValue.slice(32);
        const key = this.generateKeyFromSecretKey(encryptionSecretKey);

        const decipher = crypto.createDecipheriv(commonConstants.ENCRYPTION.ALGORITHM, key, iv);
        let decrypted = decipher.update(encryptedText, commonConstants.HEX, 'utf-8');
        decrypted += decipher.final('utf-8');
        return { status: true, decrypted };
    } catch (error) {
        return { status: false, message: error.message };
    }
}

// Generate a unique ID
generateUniqueID() {
    const randomUUID = uuidv4();
    return randomUUID;
}

// get response code
getResponseCode(key) {
    return responseCodeConstant[key];
}


async setAzureBlobStorageConfig(storageObject) {
    // get blob details from azure KeyVault
    const blob_account_name = await this.AzureKeyVault.getKeyVaultValue(commonConstants.KEY_VAULTS_NAME.BLOB_ACCOUNT_NAME);
    const blob_account_key = await this.AzureKeyVault.getKeyVaultValue(commonConstants.KEY_VAULTS_NAME.BLOB_ACCOUNT_KEY);
    const blob_url = await this.AzureKeyVault.getKeyVaultValue(commonConstants.KEY_VAULTS_NAME.BLOB_URL);

    if (!blob_account_name || !blob_account_key || !blob_url) {
        throw new Error('Azure blob key valut is not found');
    }

    storageObject._accountName = blob_account_name;
    storageObject._accountKey = blob_account_key;
    storageObject._blobUrl = blob_url;
}

async generateQR (QRDetails) {
    // Converting the data into buffer
    return await new Promise((resolve, reject) => {
        const opts = {
            type: 'image/png',
            errorCorrectionLevel: 'H',
            width: 300,
            quality: 1,
            margin: 5
        }
        QRCode.toBuffer(QRDetails, opts, async function (err, buffer) {
            if (err) {
                reject(false);
            } else {
                resolve(buffer);
            }
        })
    })

}


async encryptObjectKey(objects, key) {
    objects.forEach((value) => {
        value[key] = this.encrypt(value[key]);
    });
}


async prepareResponse(statusCode, messageCode, response) {

    const responseObj = !response ? {} : response

    return {
        'status_code': statusCode,
        'code': this.getResponseCode(messageCode),
        'response': responseObj
    }
}


// Generate random password.
getRandomPassword() {
    return generator.generate({
        length: 8,
        numbers: true,
        uppercase: true,
        lowercase: true,
        symbols: "#$%^&*@!",
        strict: true,
    });
}

// prepare event data object to inaset and update API
async prepareEventDataObject(requestData, userData, coverImageName = "", eventId = null) {
    const dateTimeObj = new DateTimeUtil();
    const currentTime = await dateTimeObj.getCurrentDateTime();

    // common data 
    let eventDataObject = {
        "eventName": requestData.event_name,
        "description": requestData.description,
        "coverImage": coverImageName,
        "startDate": requestData.start_date,
        "endDate": requestData.end_date,
        "startAt": requestData.start_at,
        "endAt": requestData.end_at,
        "currencyId": requestData.currency_id,
        "timeZone": requestData.time_zone,
        "address": requestData.address,
        "countryCode": requestData.countryCode,
        "stateCode": requestData.stateCode,
        "latitude": requestData.latitude,
        "longitude": requestData.longitude,
    }

    if (eventId) {
        // other field for update
        eventDataObject = {
            ...eventDataObject,
            "whereEventId": eventId
        };
    } else {
        // other field for insert
        eventDataObject = {
            ...eventDataObject,
            "eventType": requestData.event_type,
            "status": requestData.status,
            "organizerId": userData.user_id,
            "organizationId": userData.organization_id,
            "createdBy": userData.user_id,
            "createdOn": currentTime,
        }
    }

    return eventDataObject;
}


// checking the image object existance
async checkImageObjectPresence(requestFiles) {
    if (requestFiles) {
        const keyName = Object.keys(requestFiles)
        const allowObjectName = commonConstants.IMAGE.OBJECT_NAMES;
        // Check if the provided imageObjectName is allowed and if the image object exists in requestFiles
        return allowObjectName.includes(keyName[0]) ? true : false;
    }
    return false;
}



// Convert HTML to PDF
async generatePDF(htmlContent) {
    try {
        const browser = await puppeteer.launch({
            headless: true, // or false if you want to see the browser UI
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            executablePath: process.env.BROWSER_EXECUTABLE_PATH
        });
        const page = await browser.newPage();
        await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
        const pdfBuffer = await page.pdf({ format: 'A4' });
        await browser.close();
        return pdfBuffer;
    } catch (error) {
        console.error('Error in generatePDF:', error);
        return false
    }
}


async getTicketQrData(qrData) {
    //encrypt the values
    const ticketId = await this.customEncrypt(`${qrData.ticketId}`);
    const eventId = await this.encrypt(qrData.eventId);
    const organizationId = await this.encrypt(qrData.organizationId);
    let qrContent = {
        ticketId,
        eventId,
        organizationId,
    }

    const ticketQrData = JSON.stringify(qrContent);
    return ticketQrData;
}


async getErrorResponse(res, statusCode, messageCode) {
    const responseObj = { "code": this.getResponseCode(messageCode) }
    return res.status(statusCode).json(responseObj)
}

async prepSegmentTemplate(segment, payload){
    return segment.replace(/{(\w+)}/g, (_, key) => payload[key]);
}

async calculatePercentageValue(amount, percent) {
    const taxAmount = (amount * percent) / 100;
    return taxAmount;
}

//common function to delete user session from cache
async deleteUserSessionFromCache(userSessions) {
    const cacheKeyArray = [];
    userSessions.forEach(session => {
        const cacheKey = `${session.device_id}_${session.app_type}`;
        cacheKeyArray.push(cacheKey);
    });

    // Delete the cache entries 
    cache.del(cacheKeyArray);
    return true;
}
}

module.exports = commonHelpers;