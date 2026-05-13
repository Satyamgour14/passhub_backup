import Path from "path";
import { StatusCodes } from "http-status-codes";
import folderConstants from "~/constants/folderConstants";
import AzureBlobStorage from "~/libraries/AzureBlobStorage";
import commonConstants from "~/constants/commonConstants";

const azureBlobStorageObj = new AzureBlobStorage();

class adminAuthService {

    constructor({ adminAuthModel, DateTimeUtil, logger, commonHelpers, passwordHash, Email }) {
        this.adminAuthModel = adminAuthModel;
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.passwordHash = passwordHash;
        this.Email = Email;
    }

    /*
    User Normal login 
    @requestData request body data
    @requestHeader request header data
    */
    async normalLoginService(requestData, requestHeader) {

        try {
            const adminData = await this.adminAuthModel.checkAdminEmailExist(requestData.email);

            if (!adminData) {
                // user not found response
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_LOGIN_CREDENTIALS');
            }

            // if social user try login with normal login flow
            adminData.password = !adminData.password ? '' : adminData.password;

            // match hash password and request body password
            const isMatch = this.passwordHash.compareSync(requestData.password, adminData.password);

            if (!isMatch) {
                // Password not match response
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_LOGIN_CREDENTIALS');
            }

            let headersData = {
                'device_token': requestHeader["device-token"],
                'device_id': requestHeader["device-id"],
                'device_type': requestHeader["device-type"]
            };

            // update device id and token if already used
            await this.adminAuthModel.updateAdminHeaders(headersData);

            // update device id and token in login user detail
            await this.adminAuthModel.resetAdminHeaders(headersData, adminData.id);

            // call helper function for get loginResponse
            const userDetail = await this.adminAuthModel.getAdminDetails(adminData.id)

            const responseData = await this.commonHelpers.getAdminLoginResponse(userDetail);

            // return login success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);

        } catch (error) {
            this.logger.error('Error in normalLoginService:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * Admin Logout
     * @param {*} request 
     * @returns 
     */
    async logout(request) {
        try {
            const adminId = request.user.admin_id;

            // reset device info
            const result = await this.adminAuthModel.adminLogout(adminId);
            if (!result) {
                return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
            }

            // return logout success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
        } catch (error) {
            this.logger.error('Error in logout:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * Sign up 
     * @param {*} request 
     * @param {*} requestHeader 
     * @returns 
     */
    async signup(request, requestHeader) {
        try {
            // For admin social signup
            if (request.body.social_key && request.body.social_type) {

                // Check if a social account with the same ID already exists
                const whereSocialId = {
                    social_key: request.body.social_key,
                    social_type: request.body.social_type
                }

                const checkSocailAccountExist = await this.adminAuthModel.getSocialAdminData(whereSocialId);

                if (checkSocailAccountExist) {
                    const adminId = checkSocailAccountExist.admin_id;

                    let updateDevice = {
                        "device_id": requestHeader['device-id'],
                        "device_token": requestHeader['device-token'],
                        "device_type": requestHeader['device-type']
                    }
                    await this.adminAuthModel.resetAdminHeaders(updateDevice, adminId)

                    // call helper function for get loginResponse
                    const userDetail = await this.adminAuthModel.getAdminDetails(adminId)

                    const responseData = await this.commonHelpers.getAdminLoginResponse(userDetail);

                    // return login success response
                    return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);
                } else {
                    if (!request.body.unique_id) {
                        // Required picture field response return
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SOCIAL_ACCONUT_NOT_FOUND');
                    }

                    const customDecrypt = await this.commonHelpers.customDecrypt(request.body.unique_id);

                    if (customDecrypt.status) {
                        var decryptedData = JSON.parse(customDecrypt.decrypted);
                    }
                    if (!decryptedData) {
                        //  invalid unique id response return
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_UNIQUE_ID');
                    }

                    // Check if the unique ID has already been used
                    const checkExistedData = await this.adminAuthModel.validateNCheckUnusedAdminUniqueRID(decryptedData.unique_record_id);

                    if (!checkExistedData) {
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ALREADY_USED_LINK');
                    }

                    const doesEmailExist = {
                        email: request.body.email
                            ? request.body.email
                            : request.body.social_email ? request.body.social_email : null
                    }

                    const checkEmailExist = await this.adminAuthModel.checkAdminEmailExist(doesEmailExist.email);

                    if (checkEmailExist) {
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_EXIST');
                    }

                    // Create a new admin account and link it to the social account
                    const insertAdminData = {
                        "fullname": request.body.name ? request.body.name : null,
                        "email": request.body.email ? request.body.email : request.body.social_email ? request.body.social_email : null,
                        "password": null,
                        "profile_img_relative_path": null,
                        "admin_type": commonConstants.ADMIN_TYPE.SUB_ADMIN,
                        'device_token': requestHeader["device-token"],
                        'device_id': requestHeader["device-id"],
                        'device_type': requestHeader["device-type"]
                    }

                    const adminId = await this.adminAuthModel.signupAdmin(insertAdminData);

                    await this.adminAuthModel.mapSubAdminId(adminId, checkExistedData.unique_record_id);

                    const insertSocialData = {
                        "admin_id": adminId,
                        "social_key": request.body.social_key,
                        "social_email": request.body.email ? request.body.email : request.body.social_email ? request.body.social_email : null,
                        "social_type": request.body.social_type,
                        "created_on": this.DateTimeUtil.getCurrentDateTime()
                    }

                    await this.adminAuthModel.createSocialAdmin(insertSocialData);

                    // call helper function for get loginResponse
                    const userDetail = await this.adminAuthModel.getAdminDetails(adminId)

                    const responseData = await this.commonHelpers.getAdminLoginResponse(userDetail);

                    // Set success response
                    return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);
                }

            } else {
                // For admin normal signup
                if (!request.files) {
                    // Required picture field response return
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SELECT_PICTURE_FIRST');
                }

                const customDecrypt = await this.commonHelpers.customDecrypt(request.body.unique_id);

                let decryptedData;
                if (!customDecrypt.status) {
                    // invalid unique record id response return
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_UNIQUE_ID');
                } else {
                    decryptedData = JSON.parse(customDecrypt.decrypted);
                }

                const checkExistedData = await this.adminAuthModel.validateNCheckUnusedAdminUniqueRID(decryptedData.unique_record_id);

                if (!checkExistedData) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ALREADY_USED_LINK');
                }

                const checkEmailExist = await this.adminAuthModel.checkAdminEmailExist(request.body.email);

                if (checkEmailExist) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_EXIST');
                }

                if (request.files) {

                    if (request.files.picture.name === 'blob') {
                        request.files.picture.name = 'image.blob'
                    }

                    var extensionName = Path.extname(request.files.picture.name).toLowerCase(),
                        allowedExtention = commonConstants.IMAGE.EXTENSIONS;

                    if (!allowedExtention.includes(extensionName)) {
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EXTENTION_FILE');
                    }

                    if (request.files.picture.size > commonConstants.IMAGE.MAX_SIZE) {
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PICTURE_SIZE_LIMIT');
                    }
                }

                var imageName = null;
                if (request.files.picture) {

                    // Declering file upload path
                    const fileObject = request.files.picture,
                        folder = folderConstants.ADMIN_STAFF.PROFILE;


                    await this.commonHelpers.setAzureBlobStorageConfig(azureBlobStorageObj);
                    // calling uploadFile function and passing values
                    var imageUploaded = await azureBlobStorageObj.uploadFile(fileObject, folder);

                    imageName = imageUploaded.name // picture name
                }

                const hashPassword = await this.passwordHash.cryptPassword(request.body.password);

                const insertAdminData = {
                    "fullname": request.body.name,
                    "email": request.body.email,
                    "password": hashPassword,
                    "profile_img_relative_path": imageName,
                    "admin_type": commonConstants.ADMIN_TYPE.SUB_ADMIN,
                    'device_token': requestHeader["device-token"],
                    'device_id': requestHeader["device-id"],
                    'device_type': requestHeader["device-type"]
                }

                const adminId = await this.adminAuthModel.signupAdmin(insertAdminData);

                await this.adminAuthModel.mapSubAdminId(adminId, checkExistedData.unique_record_id);

                // call helper function for get loginResponse
                const userDetail = await this.adminAuthModel.getAdminDetails(adminId)

                // call helper function for get adminLoginResponse
                const responseData = await this.commonHelpers.getAdminLoginResponse(userDetail);

                // Set success response
                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);
            }

        } catch (error) {
            this.logger.error('Error in signup:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * send link to reset password
     * @param {*} requestBody 
     * @returns 
     */
    async forgotPassword(requestBody) {
        try {
            const adminData = await this.adminAuthModel.checkAdminEmailExist(requestBody.email);

            if (!adminData) {
                // user not found response
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ACCONUT_NOT_FOUND');
            }

            // generate 4 digit code
            const code = await this.commonHelpers.getOtp();

            // send email with encrypted link to reset new password
            let encryptData = `{"email": "${adminData.email}"}`;
            const encryptedLink = await this.commonHelpers.customEncrypt(encryptData);

            let emailResponse = {},
                response = {};

            // Skip sending emails while running test cases
            if (requestBody.skip_email_send) {
                emailResponse.status = true;
                response.encryptedLink = encryptedLink;
                response.verificationCode = code;
                
            } else {
                const mailOptions = {
                    subject: `Reset Your Password - ${process.env.APP_NAME}`,
                    to: [{ address: adminData.email }],
                    template: 'adminResetPassword',
                    context: {
                        app_name: process.env.APP_NAME,
                        admin_base_url: process.env.SENDING_EMAIL_LOGO_PATH,
                        link: `${process.env.ADMIN_URL_BASE}reset-password/${encryptedLink}`,
                        code: code
                    }
                };
                // calling email librabry to send mail
                emailResponse = await this.Email.sendEmail(mailOptions);
            }

            // email not sent
            if (!emailResponse.status) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_SEND_FAIL');
            }

            // update verification code in DB
            const result = await this.adminAuthModel.saveForgotPasswordCode(adminData.email, code);
            if (!result) {
                return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
            }

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', response);

        } catch (error) {
            this.logger.error('Error in forgotPassword:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * reset new password
     * @param {*} requestBody 
     * @returns 
     */
    async resetPassword(requestBody) {
        try {
            const customDecrypt = await this.commonHelpers.customDecrypt(requestBody.unique_record);
            if (!customDecrypt.status) {
                // invalid unique record id response return
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_UNIQUE_ID');
            }
            const decryptedData = JSON.parse(customDecrypt.decrypted);
            // checking email existanse
            const adminData = await this.adminAuthModel.checkAdminEmailExist(decryptedData.email);
            if (!adminData) {
                // email not exist
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ACCONUT_NOT_FOUND');
            }

            // checking is link valid
            if (!adminData.forgot_pass_unique_code) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ALREADY_USED_LINK');
            }

            // matching verification code
            if (requestBody.verification_code != adminData.forgot_pass_unique_code) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'OTP_NOT_MATCH');
            }

            // encrypt password
            const hashPassword = await this.passwordHash.cryptPassword(requestBody.password);

            // update new password in db and remove verification code
            let updateObj = {
                'password': hashPassword,
                'forgotPasswordCode': null,
                'whereEmail': adminData.email
            }

            const result = await this.adminAuthModel.updatePassword(updateObj);
            if (!result) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PASSWORD_UPDATE_FAILED');
            }

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in resetPassword:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }
}

module.exports = adminAuthService;