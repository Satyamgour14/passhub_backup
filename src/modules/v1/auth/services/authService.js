import Path from "path";
import Jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
import segmentConstants from '~/constants/segmentConstants';
import folderConstants from "~/constants/folderConstants";

/**
 * creating AuthModel object for access the database 
 */
class authService {

    constructor({ authModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, AzureBlobStorage, commonHelpers, AzureKeyVault, SegmentService, settingsModel }) {
        this.authModel = authModel;
        this.DateTimeUtil = DateTimeUtil;
        this.passwordHash = passwordHash;
        this.logger = logger;
        this.Email = Email;
        this.JwtAuthSecurity = JwtAuthSecurity;
        this.AzureBlobStorage = AzureBlobStorage;
        this.commonHelpers = commonHelpers;
        this.azureKeyVault = AzureKeyVault
        this.SegmentService = SegmentService;
        this.settingsModel = settingsModel;
    }

    async updateHeaderInfo(requestHeader, userQuery, changeLanguage = true) {

        const resetWhere = {
            'appType': userQuery.appType,
            'deviceId': requestHeader["device-id"]
        }

        // reset headers
        await this.authModel.resetHeader(resetWhere);

        // Prepare sessionObj for insert
        const sessionObj = {
            'userId': userQuery.id,
            'appType': userQuery.appType,
            'deviceId': requestHeader["device-id"],
            'deviceToken': requestHeader["device-token"],
            'deviceType': requestHeader["device-type"],
            'loggedInAt': this.DateTimeUtil.getCurrentDateTime()
        }

        await this.authModel.insertSessionInfo(sessionObj);

        if (changeLanguage) {
            await this.settingsModel.changeLanguage({
                "userId": userQuery.id,
                "language": requestHeader["language"]
            });
        }
    }


    // validate users 
    async validateUserBeforeLogin(requestData, userData) {

        // condition to restrict customer to do cross app login and allowing organizer and staff to do cross login
        if (userData.user_type === commonConstants.USER_TYPE.CUSTOMER && userData.user_type !== requestData.user_type) {
            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CUSTOMER_ACCOUNT_ALREADY_EXIST');

            // condition to restrict scanner to do login from organizer's route
        } else if (userData.user_type === commonConstants.USER_TYPE.SCANNER && requestData.user_type === commonConstants.USER_TYPE.ORGANIZER) {
            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SCANNER_ACCOUNT_ALREADY_EXIST');
        }

        if (requestData.password) {
            // if social user try login with normal login flow
            userData.password = userData.password === null ? '' : userData.password;

            // match hash password and request body password
            const isMatch = this.passwordHash.compareSync(requestData.password, userData.password);
            if (!isMatch) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_LOGIN_CREDENTIALS');
            }
        }

        if (userData.status !== commonConstants.STATUS.ACTIVE) {
            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INACTIVE_USER');
        }

        if (userData.is_deleted === commonConstants.STATUS.DELETED) {
            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_ACCOUNT_DELETED');
        }

        return true;
    }



    // prepare and create user segment
    async PrepareAndCreateSegment(segment, userId) {
        const prepSegmentName = await this.commonHelpers.prepSegmentTemplate(
            segment, 
            {organizerId:userId}
        );

       return await this.SegmentService.createSegment(prepSegmentName);
    }


    /*
    User Normal login 
    @requestData request body data
    @requestHeader request header data
    */
    async normalLoginService(requestData, requestHeader) {
        try {
            // set where condition for check exist a  
            const getUserQuery = {
                'email': requestData.email
            };

            // fetch the combination of email and user type
            let userData = await this.authModel.getUserData(getUserQuery);

            if (!userData) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_LOGIN_CREDENTIALS');
            }

            const validateResult = await this.validateUserBeforeLogin(requestData, userData);
            if (validateResult.status_code === StatusCodes.BAD_REQUEST) {
                return validateResult;
            }

            let userQuery = {
                'id': userData.id,
                'appType': requestData.user_type,
            };

            const changeLanguage = false;
            // update device id and device token
            await this.updateHeaderInfo(requestHeader, userQuery, changeLanguage);

            // fetch user details for user login response
            let userDetail = await this.authModel.fetchLoginResponseDetails(userQuery);

            // set deviceId in user details
            userDetail.device_id = requestHeader["device-id"];

            //call helper function to get prepare login response
            const responseData = await this.commonHelpers.getLoginResponse(userDetail, requestData.user_type);
            if (!responseData) {
                // not getting login response due to an unexpected error
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'LOGIN_RESPONSE_NOT_GET');
            }

            // return login success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);

        } catch (error) {
            this.logger.error('Error in normalLoginService:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * create scanner and reture user id
     * @param {*} requestData 
     * @param {*} requestHeader 
     * @param {*} profileImgName 
     * @param {*} cryptPassword 
     * @returns 
     */
    async createScanner(requestData, profileImgName = null, cryptPassword = null) {
        try {
            const currentTime = this.DateTimeUtil.getCurrentDateTime();

            if (!profileImgName && requestData.user_image_url) {
                profileImgName = requestData.user_image_url;
            }

            // user signup as a scanner
            const scannerDataObj = {
                'organization_id': requestData.organizationId,
                'user_type': commonConstants.USER_TYPE.SCANNER,
                'email': requestData.email,
                'password': cryptPassword,
                'first_name': requestData.first_name,
                'last_name': requestData.last_name,
                'user_image_relative_path': profileImgName,
                'signup_type': requestData.signup_type,
                'created_at': currentTime,
            };
            let returnUserId = await this.authModel.signupScanner(scannerDataObj);

            // update user id as a staff member id in staff table
            const memberUserObj = {
                'uniqueRecordId': requestData.decrypt_secret_code.unique_record_id,
                'memberUserId': returnUserId
            }
            await this.authModel.addMemberUserId(memberUserObj);

            return returnUserId;
        } catch (error) {
            this.logger.error('Error in createScanner:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * 
     * @param {*} encryptedKey 
     * @returns 
     */
        async checkStaffEncryptedDetails(requestData) {
            try {
    
                const encryptedKey = requestData.secret_code;
                // decrypt user details and get unique record id
                const customDecrypt = await this.commonHelpers.customDecrypt(encryptedKey);

                // rerurn response if encrypted details is invalid
                if (customDecrypt.status !== undefined && customDecrypt.status === false) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_UNIQUE_ID');
                }
                const decryptedData = JSON.parse(customDecrypt.decrypted);
    
                // checking user exist with unique record id
                const checkExistedData = await this.authModel.checkIsUniqueRecordIdUsed(decryptedData.unique_record_id);
                if (!checkExistedData) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ALREADY_USED_LINK');
                }
    
                if (requestData.user_type) {
                    const userType = Number(decryptedData.role) === commonConstants.STAFF_ROLE.SCANNER
                        ? commonConstants.USER_TYPE.SCANNER
                        : commonConstants.USER_TYPE.ORGANIZER;

                    if (requestData.user_type !== userType) {
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_USER_TYPE');
                    }
                }
    
                requestData.decrypt_secret_code = decryptedData;
                requestData.organizationId = checkExistedData.organization_id;
    
                return requestData
            } catch (error) {
                this.logger.error('Error in checkStaffEncryptedDetails:', error);
                return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
            }
        }

    /**
     * register customer user
     * @param {*} requestData 
     * @param {*} signupType 
     * @param {*} cryptPassword 
     * @param {*} profileImgName 
     * @returns 
     */
    async createCustomerUser(requestData, signupType, cryptPassword = null, profileImgName = null, organizationId = null) {
        try {
            const currentTime = this.DateTimeUtil.getCurrentDateTime();

            // set default user status
            const defaultUserStatus = organizationId !== null ? 1 : 0;

            // prepare customer object
            const customerDataObj = {
                'created_at': currentTime,
                'email': requestData.email,
                'first_name': requestData.first_name,
                'last_name': requestData.last_name,
                'password': cryptPassword,
                'signup_type': signupType,
                'user_image_relative_path': profileImgName,
                'user_type': commonConstants.USER_TYPE.CUSTOMER,
                'organization_id': organizationId,
                'is_default_user': defaultUserStatus
            };

            return await this.authModel.signupCustomer(customerDataObj);

        } catch (error) {
            this.logger.error('Error in createCustomerUser:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }



    /**
     * register organizer user
     * @param {*} requestData 
     * @param {*} signupType 
     * @param {*} cryptPassword 
     * @param {*} profileImgName 
     * @returns 
     */
    async createOrganizerUser(requestData, signupType, cryptPassword = null, profileImgName = null) {
        try {
            const currentTime = this.DateTimeUtil.getCurrentDateTime(),
                city = requestData.city ? requestData.city : null,
                state = requestData.state ? requestData.state : null,
                state_code = requestData.state_code ? requestData.state_code : null,
                country = requestData.country ? requestData.country : null,
                postal_code = requestData.postal_code ? requestData.postal_code : null,
                phone_country_code = requestData.phone_country_code ? requestData.phone_country_code : null,
                phone_dial_code = requestData.phone_dial_code ? requestData.phone_dial_code : null,
                phone_number = requestData.phone_number ? requestData.phone_number : null,
                bio = requestData.bio ? requestData.bio : null,
                email = requestData.email ? requestData.email : null;

                if (!profileImgName && requestData.user_image_url) {
                    profileImgName = requestData.user_image_url;
                }

            const organizerDataObj = {
                'user_type': requestData.user_type,
                'first_name': requestData.first_name,
                'last_name': requestData.last_name,
                'email': email,
                'address': requestData.address,
                'latitude': requestData.latitude,
                'longitude': requestData.longitude,
                'city': city,
                'state': state,
                'state_code': state_code,
                'country': country,
                'postal_code': postal_code,
                'phone_country_code': phone_country_code,
                'phone_dial_code': phone_dial_code,
                'phone_number': phone_number,
                'bio': bio,
                'signup_type': signupType,
                'created_at': currentTime,
                'password': cryptPassword,
                'user_image_relative_path': profileImgName
            }

            return await this.authModel.signupOrganizer(organizerDataObj);

        } catch (error) {
            this.logger.error('Error in createOrganizerUser:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    // update userType and organizationId in users and member userId
    async convertCustomerToStaff(existingUserData, requestData, requestHeader){
        const userId = existingUserData.user_id;

        const address =  requestData.address ? requestData.address 
                : existingUserData.address ? existingUserData.address : null,
            
            latitude = requestData.latitude ? requestData.latitude 
                : existingUserData.latitude ? existingUserData.latitude : null,
            
            longitude = requestData.longitude ? requestData.longitude 
                : existingUserData.longitude ? existingUserData.longitude : null,

            city = requestData.city ? requestData.city 
                : existingUserData.city ? existingUserData.city : null,

            state = requestData.state ? requestData.state 
                : existingUserData.state ? existingUserData.state : null,

            stateCode = requestData.state_code ? requestData.state_code 
                : existingUserData.state_code ? existingUserData.state_code : null,

            country = requestData.country ? requestData.country 
                : existingUserData.country ? existingUserData.country : null,

            postalCode = requestData.postal_code ? requestData.postal_code 
                : existingUserData.postal_code ? existingUserData.postal_code : null;

        const updateStaff = {
            'userId': userId,
            'organizationId': requestData.organizationId,
            'userType': requestData.user_type,
            'address': address,
            'latitude': latitude,
            'longitude': longitude,
            'city': city,
            'state': state,
            'stateCode': stateCode,
            'country': country,
            'postalCode': postalCode,
            'phoneCountryCode': requestData.phone_country_code ? requestData.phone_country_code : null,
            'phoneDialCode': requestData.phone_dial_code ? requestData.phone_dial_code : null,
            'phoneNumber': requestData.phone_number ? requestData.phone_number : null,
            'bio': requestData.bio ? requestData.bio : null,
            'uniqueRecordId': requestData.decrypt_secret_code.unique_record_id,
        }

        const result = await this.authModel.convertCustomerToStaff(updateStaff);
        if (!result) {
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }

        const userQuery = {
            'id': userId,
            'appType': requestData.user_type
        };

        const changeLanguage = true;
        // reset headers info
        await this.updateHeaderInfo(requestHeader, userQuery, changeLanguage);

        const userDetail = await this.authModel.fetchLoginResponseDetails(userQuery);

        // set deviceId in user details
        userDetail.device_id = requestHeader["device-id"];

        // call helper function for get loginResponse
        const responseData = await this.commonHelpers.getLoginResponse(userDetail, requestData.user_type);
        if (!responseData) {
            // not getting login response due to an unexpected error
            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'LOGIN_RESPONSE_NOT_GET');
        }

        // return signup success response
        return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);
    }


    // validate email existance
    async validateEmailExistance(requestData, existingUserData, requestHeader) {
        if (!requestData.secret_code && existingUserData) {
            // return response if email already exist
            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_EXIST');
        } else if (requestData.secret_code && (existingUserData && existingUserData.user_type !== commonConstants.USER_TYPE.CUSTOMER) ) {
            // return response if email already registered with organizer or staff
            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_EXIST');
        } else if (requestData.secret_code && (existingUserData && existingUserData.user_type === commonConstants.USER_TYPE.CUSTOMER)) {

            if (existingUserData.status === commonConstants.STATUS.INACTIVE) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INACTIVE_USER');
            }

            if (existingUserData.is_deleted === commonConstants.STATUS.DELETED) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_ACCOUNT_DELETED');
            }

            // convert customer to staff and return with login response 
            return await this.convertCustomerToStaff(existingUserData, requestData, requestHeader);
        }
    }


    /*
    User Normal signup 
    @requestData request body data
    @requestFiles request files data
    @requestHeader request header data
    */
    async normalSignupService(requestData, requestFiles, requestHeader) {
        try {
            const currentTime = this.DateTimeUtil.getCurrentDateTime();

            // social signup-login functionality
            if (requestData.social_key && requestData.social_type) {
                let query = {
                    'social_key': requestData.social_key,
                    'social_type': requestData.social_type,
                    'user_type': requestData.user_type
                }

                if (requestData.social_email && !requestData.secret_code) {

                    let getUserQuery = { 'email': requestData.social_email };

                    // fetch the combination of email and user type
                    let getUserData = await this.authModel.getUserData(getUserQuery);

                    // if not undefined then user account linked as social and loggedin in
                    if (getUserData !== undefined) {

                        const validateResult = await this.validateUserBeforeLogin(requestData, getUserData);
                        if (validateResult.status_code === StatusCodes.BAD_REQUEST) {
                            return validateResult;
                        }

                        let userQuery = {
                            'id': getUserData.id,
                            'appType': requestData.user_type
                        };

                        const changeLanguage = false;
                        // update device id and device token
                        await this.updateHeaderInfo(requestHeader,userQuery, changeLanguage)

                        //if social key and social type exist then update else create
                        const socialUserExist = await this.authModel.fetchSocialUserData(query);

                        if (socialUserExist === undefined) {
                            const userDetailsToInsert = {
                                'social_email': requestData.social_email,
                                'social_key': requestData.social_key,
                                'social_type': requestData.social_type,
                                'user_id': getUserData.id
                            }
                            await this.authModel.createSocialUser(userDetailsToInsert);
                        } else {
                            // Prepare details for updating user social account
                            const userDetailsToUpdate = {
                                'social_key': requestData.social_key,
                                'social_email': requestData.social_email,
                                'social_type': requestData.social_type,
                                'where_user_id': socialUserExist.user_id,
                                'where_social_key': requestData.social_key,
                                'where_social_type': requestData.social_type
                            }
                            await this.authModel.updateUserSocialAccount(userDetailsToUpdate);
                        }

                        // fetch user details for user login response
                        let userDetail = await this.authModel.fetchLoginResponseDetails(userQuery);

                        // set deviceId in user details
                        userDetail.device_id = requestHeader["device-id"];

                        // call helper function for get loginResponse
                        const responseData = await this.commonHelpers.getLoginResponse(userDetail, requestData.user_type);
                        if (!responseData) {
                            // not getting login response due to an unexpected error
                            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'LOGIN_RESPONSE_NOT_GET');
                        }

                        // set login success response
                        return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);
                    }
                }

                // check social key exist
                const socialUserExist = await this.authModel.fetchSocialUserData(query);
                
                // if condition true then run social login functionality
                if (socialUserExist) {
                    if(requestData.secret_code && socialUserExist.user_type !== commonConstants.USER_TYPE.CUSTOMER){
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_EXIST');
                    }
                    
                    //return response if user account inactive 
                    if (socialUserExist.status !== commonConstants.STATUS.ACTIVE) {
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INACTIVE_USER');
                    }

                    //return response if user account deleted 
                    if (socialUserExist.is_deleted === commonConstants.STATUS.DELETED) {
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_ACCOUNT_DELETED');
                    }

                    let userQuery = {
                        'id': socialUserExist.user_id,
                        'appType': requestData.user_type
                    };
                    const changeLanguage = false;
                    // update device id and device token
                    await this.updateHeaderInfo(requestHeader, userQuery, changeLanguage);

                    requestData.social_email = requestData.social_email === undefined ? '' : requestData.social_email

                    const updateSocialEmail = {
                        'social_email': requestData.social_email,
                        'where_social_key': requestData.social_key,
                        'where_social_type': requestData.social_type,
                        'where_user_id': socialUserExist.user_id
                    }
                    await this.authModel.updateUserSocialEmail(updateSocialEmail);

                    // fetch user details for user login response
                    let userDetail = await this.authModel.fetchLoginResponseDetails(userQuery);
                    
                    // set deviceId in user details
                    userDetail.device_id = requestHeader["device-id"];

                    // prepare login response
                    const responseData = await this.commonHelpers.getLoginResponse(userDetail, requestData.user_type);
                    if (!responseData) {
                        // not getting login response due to an unexpected error
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'LOGIN_RESPONSE_NOT_GET');
                    }

                    // set login success response
                    return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);

                } else { // social signup functionality

                    // check secret code required on scanner signup 
                    if (requestData.user_type === commonConstants.USER_TYPE.SCANNER && !requestData.secret_code) {
                        //return error code for secret_code require
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_REQUEST_PARAMETERS');
                    }

                    // check staff encrypted details
                    if (requestData.secret_code) {
                        const result = await this.checkStaffEncryptedDetails(requestData);
                        if (result.status_code === StatusCodes.BAD_REQUEST) {
                            return result;
                        }
                    }                    

                    const profileImgName = null; // We do not currently have a parameter for user profile images in the social signup.
                    requestData.last_name = requestData.last_name === undefined ? null : requestData.last_name;
                    requestData.email = requestData.social_email;

                    const emailExistResult = await this.authModel.checkEmailExistenceInUsersAndSocialLinkAndGetData(requestData.email);
                    if (emailExistResult) {
                        return await this.validateEmailExistance(requestData, emailExistResult, requestHeader);
                    }

                    var userId = "";
                    // save organizer address breakdown 
                    if (requestData.user_type === commonConstants.USER_TYPE.ORGANIZER) {

                        userId = await this.createOrganizerUser(requestData, commonConstants.SIGNUP_TYPE.SOCIAL);

                    } else if (requestData.user_type === commonConstants.USER_TYPE.CUSTOMER) {

                        // create customer
                        userId = await this.createCustomerUser(requestData, commonConstants.SIGNUP_TYPE.SOCIAL);

                    } else if (requestData.user_type === commonConstants.USER_TYPE.SCANNER) {

                        requestData.signup_type = commonConstants.SIGNUP_TYPE.SOCIAL
                        // creating scanner
                        userId = await this.createScanner(requestData, profileImgName);

                    } else {
                        // invalid user type
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_USER_TYPE');
                    }

                    if (userId.status_code === StatusCodes.INTERNAL_SERVER_ERROR) {
                        return userId;
                    }

                    const userQuery = { 
                        'id': userId,
                        'appType': requestData.user_type 
                    };
                    const changeLanguage = true;
                    // reset headers info
                    await this.updateHeaderInfo(requestHeader, userQuery, changeLanguage);

                    // save user's social details
                    const userDetailsToInsert = {
                        'social_email': requestData.email ? requestData.email : null,
                        'social_key': requestData.social_key,
                        'social_type': requestData.social_type,
                        'user_id': userId
                    }
                    await this.authModel.createSocialUser(userDetailsToInsert);

                    // save organizer details in staff if user does not staff member
                    if (requestData.user_type === commonConstants.USER_TYPE.ORGANIZER) {

                        requestData.last_name = requestData.last_name === null ? '' : requestData.last_name;

                        let organizationId = requestData.organizationId;

                        if (!requestData.secret_code) {
                            const organizationObj = {
                                'organizationName': `${requestData.first_name} ${requestData.last_name}`,
                                'organizerId': userId
                            }

                            organizationId = await this.authModel.createOrganization(organizationObj);

                            // get unique record id
                            const generateUniqueNumber = await this.commonHelpers.generateUniqueID();

                            let staffRole = '';
                            // Determine the staff role based on the user type
                            if (requestData.user_type === commonConstants.USER_TYPE.SCANNER) {
                                staffRole = commonConstants.STAFF_ROLE.SCANNER;
                            } else if (requestData.user_type === commonConstants.USER_TYPE.ORGANIZER) {
                                staffRole = commonConstants.STAFF_ROLE.ORGANIZER;
                            }

                            // Create staff member object in the staff table
                            const staffMemberObj = {
                                'created_at': currentTime,
                                'created_by': userId,
                                'email': requestData.email,
                                'image_relative_path': profileImgName,
                                'member_user_id': userId,
                                'name': `${requestData.first_name} ${requestData.last_name}`,
                                'organization_id': organizationId,
                                'role': staffRole,
                                'unique_record_id': generateUniqueNumber
                            }
                            await this.authModel.createStaffMember(staffMemberObj);


                            /* create a default customer user for organizer */
                            // set email for default user
                            requestData.email = `${requestData.first_name}_${requestData.last_name}_default_${organizationId}${commonConstants.DEFAULT_USER_EMAIL_POSTFIX}`;

                            // generate random password
                            let randomPassword = await this.commonHelpers.getRandomPassword();
                            let cryptPassword = await this.passwordHash.cryptPassword(randomPassword);

                            const returnUserId = await this.createCustomerUser(
                                requestData,
                                commonConstants.SIGNUP_TYPE.NORMAL, //set normal type normal for the default user 
                                cryptPassword,
                                profileImgName,
                                organizationId
                            );

                            // set default user account inactive
                            await this.authModel.setUserStatusInactive({ 'user_id': returnUserId });

                            // create user segment
                            await this.PrepareAndCreateSegment(segmentConstants.NOTIFICATION_SEGMENT.FAV_ORG.TEMPLATE, userId);

                        } else {

                            // update user id as a staff member id in staff table
                            const memberUserObj = {
                                'uniqueRecordId': requestData.decrypt_secret_code.unique_record_id,
                                'memberUserId': userId
                            }

                            await this.authModel.addMemberUserId(memberUserObj);
                        }

                        // set organization id in users table for both main organizer and staff member
                        await this.authModel.setOrganizationIdInUsers(userId, organizationId);

                    }

                    
                    // fetch user details for user login response
                    let userDetail = await this.authModel.fetchLoginResponseDetails(userQuery);

                    // set deviceId in user details
                    userDetail.device_id = requestHeader["device-id"];

                    // prepare login response
                    const responseData = await this.commonHelpers.getLoginResponse(userDetail, requestData.user_type);
                    if (!responseData) {
                        // not getting login response due to an unexpected error
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'LOGIN_RESPONSE_NOT_GET');
                    }

                    // return social signup success response
                    return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);
                }

            } else {
                // normal signup functionality

                // check staff encrypted details
                if (requestData.secret_code) {
                    const result = await this.checkStaffEncryptedDetails(requestData);
                    if (result.status_code === StatusCodes.BAD_REQUEST) {
                        return result;
                    }
                }

                const emailExistResult = await this.authModel.checkEmailExistenceInUsersAndSocialLinkAndGetData(requestData.email);
                if (emailExistResult) {
                    return await this.validateEmailExistance(requestData, emailExistResult, requestHeader);
                }

                let cryptPassword = await this.passwordHash.cryptPassword(requestData.password)

                // upload profile picture
                let folder, profileImgName = null;

                if (requestFiles) {

                    const profileImage = requestFiles.user_image;
                    if (profileImage) {

                        //Checking size of image
                        if (Math.round(profileImage.size) >= commonConstants.IMAGE.MAX_SIZE) {
                            // set response
                            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PICTURE_SIZE_LIMIT');
                        }

                        //Checking extention of profile image
                        const extensionName = Path.extname(profileImage.name).toLowerCase(),
                            allowedExtention = commonConstants.IMAGE.EXTENSIONS;

                        if (!allowedExtention.includes(extensionName)) {
                            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EXTENTION_FILE');
                        }

                        folder = requestData.user_type === commonConstants.USER_TYPE.CUSTOMER
                            ? folderConstants.CUSTOMER.PROFILE
                            : folderConstants.ORGANIZER.PROFILE;

                        await this.commonHelpers.setAzureBlobStorageConfig(this.AzureBlobStorage);

                        // upload image according user signup type
                        const profileUploaded = await this.AzureBlobStorage.uploadFile(profileImage, folder);
                        profileImgName = profileUploaded.name
                    }

                    if (requestFiles.gallery_img != undefined) {

                        const galleryImages = Array.isArray(requestFiles.gallery_img) ? requestFiles.gallery_img : [requestFiles.gallery_img];

                        // check max upload limit
                        if (galleryImages.length > commonConstants.UPLOAD.MAX_LIMIT) {
                            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'MAX_UPLOAD_LIMIT');
                        }

                        for (const imageFile of galleryImages) {


                            if (Math.round(imageFile.size) >= commonConstants.IMAGE.MAX_SIZE) {
                                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PICTURE_SIZE_LIMIT');
                            }

                            const extensionName = Path.extname(imageFile.name).toLowerCase(),
                                allowedExtention = commonConstants.IMAGE.EXTENSIONS;

                            if (!allowedExtention.includes(extensionName)) {
                                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EXTENTION_FILE');
                            }
                        }
                    }
                }
                var userId;
                if (requestData.user_type === commonConstants.USER_TYPE.CUSTOMER) {
                    // user signup as a customer
                    const returnUserId = await this.createCustomerUser(
                        requestData,
                        commonConstants.SIGNUP_TYPE.NORMAL,
                        cryptPassword,
                        profileImgName
                    );

                    if (returnUserId.status_code === StatusCodes.INTERNAL_SERVER_ERROR) {
                        return returnUserId;
                    }

                    userId = returnUserId;

                } else if (requestData.user_type === commonConstants.USER_TYPE.ORGANIZER) {
                    // user signup as a organizer
                    userId = await this.createOrganizerUser(
                        requestData,
                        commonConstants.SIGNUP_TYPE.NORMAL,
                        cryptPassword,
                        profileImgName
                    );

                    if (userId.status_code === StatusCodes.INTERNAL_SERVER_ERROR) {
                        return userId;
                    }

                    // setting organization id
                    let organizationId = !requestData.organizationId ? null : requestData.organizationId;

                    if (!requestData.secret_code) {
                        const organizationName = requestData.organization_name;
                        const organizationObj = {
                            'organizationName': organizationName,
                            'organizerId': userId
                        }

                        organizationId = await this.authModel.createOrganization(organizationObj);

                        // generate unique record id
                        const generateUniqueNumber = await this.commonHelpers.generateUniqueID();

                        // save main organizer details in staff table
                        const staffMemberObj = {
                            'created_at': currentTime,
                            'created_by': userId,
                            'email': requestData.email,
                            'image_relative_path': profileImgName,
                            'member_user_id': userId,
                            'name': `${requestData.first_name} ${requestData.last_name}`,
                            'organization_id': organizationId,
                            'role': commonConstants.STAFF_ROLE.ORGANIZER,
                            'unique_record_id': generateUniqueNumber
                        }
                        await this.authModel.createStaffMember(staffMemberObj);


                        /* create a default customer user for organizer */

                        // create email from organization name for default user, replace space to underscore
                        let prepareEmail = organizationName.replace(/\s+/g, '_');
                        requestData.email = `${prepareEmail}_${organizationId}${commonConstants.DEFAULT_USER_EMAIL_POSTFIX}`;

                        // generate random password
                        let randomPassword = await this.commonHelpers.getRandomPassword();
                        let cryptPassword = await this.passwordHash.cryptPassword(randomPassword);

                        const returnUserId = await this.createCustomerUser(
                            requestData,
                            commonConstants.SIGNUP_TYPE.NORMAL,
                            cryptPassword,
                            profileImgName,
                            organizationId
                        );

                        // set user account inactive
                        this.authModel.setUserStatusInactive({ 'user_id': returnUserId });

                        // create user segment
                        await this.PrepareAndCreateSegment(segmentConstants.NOTIFICATION_SEGMENT.FAV_ORG.TEMPLATE, userId);

                    } else {
                        // update user id as a staff member id in staff table
                        const memberUserObj = {
                            'uniqueRecordId': requestData.decrypt_secret_code.unique_record_id,
                            'memberUserId': userId
                        }

                        await this.authModel.addMemberUserId(memberUserObj);
                    }

                    // set organization id in users table for both main organizer and staff member
                    await this.authModel.setOrganizationIdInUsers(userId, organizationId);

                    // save organizer gallery image
                    if (requestFiles && requestFiles.gallery_img) {

                        let galleryPath = folderConstants.ORGANIZER.GALLERY;

                        const galleryImages = Array.isArray(requestFiles.gallery_img) ? requestFiles.gallery_img : [requestFiles.gallery_img];

                        // upload multipal image
                        const saveGalleryArray = [];
                        for (const imageFile of galleryImages) {

                            await this.commonHelpers.setAzureBlobStorageConfig(this.AzureBlobStorage);
                            const galleryUploaded = await this.AzureBlobStorage.uploadFile(imageFile, galleryPath);
                            let imgName = galleryUploaded.name

                            const saveGalleryImg = {
                                'image_name': imgName,
                                'organizer_id': userId,
                                'uploaded_at': currentTime,
                            }
                            saveGalleryArray.push(saveGalleryImg);
                        }                        
                        await this.authModel.saveOrganizerGalleryImages(saveGalleryArray);                        
                    }


                } else if (requestData.user_type === commonConstants.USER_TYPE.SCANNER) {

                    requestData.signup_type = commonConstants.SIGNUP_TYPE.NORMAL
                    // calling create scanner to create scanner
                    const returnResponse = await this.createScanner(requestData, profileImgName, cryptPassword);
                    // checking if return server error
                    if (returnResponse.status_code === StatusCodes.INTERNAL_SERVER_ERROR) {
                        return returnResponse;
                    }
                    userId = returnResponse;

                } else {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_USER_TYPE');
                }

                const userQuery = { 
                    'id': userId,
                    'appType': requestData.user_type 
                };

                const changeLanguage = true;
                // reset headers info
                await this.updateHeaderInfo(requestHeader, userQuery, changeLanguage);

                const userDetail = await this.authModel.fetchLoginResponseDetails(userQuery);

                // set deviceId in user details
                userDetail.device_id = requestHeader["device-id"];

                // call helper function for get loginResponse
                const responseData = await this.commonHelpers.getLoginResponse(userDetail, requestData.user_type);
                if (!responseData) {
                    // not getting login response due to an unexpected error
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'LOGIN_RESPONSE_NOT_GET');
                }

                // return signup success response
                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);
            }

        } catch (error) {
            this.logger.error('Error in normalSignupService:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /*
    forgot password 
    @requestData request body data
    @requestHeader request header data
    */
    async forgotPasswordService(requestData) {
        try {
            const getUserQuery = {
                'email': requestData.email
            };

            // fetch the combination of email and user type
            let checkEmail = await this.authModel.getUserData(getUserQuery);

            // return response if email not exist
            if (!checkEmail) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ACCONUT_NOT_FOUND');
            }

            //return response if user account inactive 
            if (checkEmail.status !== commonConstants.STATUS.ACTIVE) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INACTIVE_USER');
            }

            //return response if user account deleted 
            if (checkEmail.is_deleted === commonConstants.STATUS.DELETED) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_ACCOUNT_DELETED');
            }

            const otp = await this.commonHelpers.getOtp();
            let emailReturn = requestData.skip_email_send ? { 'status': true } : { 'status': false };

            if (!process.env.APP_NAME) {
                throw new Error('APP_NAME is not defined in the env file');
            }
            if (!process.env.SENDING_EMAIL_LOGO_PATH) {
                throw new Error('SENDING_EMAIL_LOGO_PATH is not defined in the env file');
            }

            if (!emailReturn.status) {
                const mailOptions = {
                    subject: 'Reset Password - ' + process.env.APP_NAME,
                    to: [{ address: requestData.email }],
                    template: 'forgotpassword',
                    context: {
                        code: otp,
                        email: requestData.email,
                        admin_base_url: process.env.SENDING_EMAIL_LOGO_PATH,
                        app_name: process.env.APP_NAME,
                        css_file_path: folderConstants.CSS_FILE_PATH
                    }
                };

                emailReturn = await this.Email.sendEmail(mailOptions)
            }

            if (!emailReturn.status) {
                // set failed response 
                return {
                    status_code: StatusCodes.EXPECTATION_FAILED,
                    code: await this.commonHelpers.getResponseCode('EMAIL_SEND_FAIL')
                };
            }

            const updateCode = {
                'otp': otp,
                'where_email': requestData.email
            }
            await this.authModel.updateForgotCode(updateCode);

            let tokenData = {
                'user_type': requestData.user_type,
                'email': requestData.email
            };

            // generate token by email and user type and send in response
            let token = await this.JwtAuthSecurity.generateJwtToken(tokenData);
            if (token.status === false) {
                // Failed to generate JWT token
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CREATE_JWT_TOKEN_FAILED');
            }

            // set success response 
            let responseData = { token };
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);

        } catch (error) {
            this.logger.error('Error in forgotPasswordService:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /*
    Function to verify otp of forgot password email
    @requestData request body data
    @requestHeader request header data
    */
    async resetPassword(requestData) {
        try {
            const decodedData = await this.commonHelpers.verifyJwtTokenData(requestData.token);

            if (!decodedData) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TOKEN_EXPIRE');
            }

            const email = decodedData.email,
                password = requestData.new_password,
                code = requestData.code,
                currentTime = this.DateTimeUtil.getCurrentDateTime();

            // fetch the combination of email and user type
            const userData = await this.authModel.getUserData({ "email": email });

            // Check if the provided verification code for password reset matches the stored code
            if (!userData || userData.forgot_pass_code != code) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'OTP_NOT_MATCH');
            }

            // encrypt password
            const hashPassword = await this.passwordHash.cryptPassword(password);

            // update new password
            const updateData = {
                'password': hashPassword,
                'updated_at': currentTime,
                'forgot_pass_code': null,
                'where_email': email
            }
            let updateResult = await this.authModel.setNewPassword(updateData);

            if (updateResult) {
                // set success response
                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
            }

        } catch (error) {
            this.logger.error('Error in resetPassword:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * get profile picture without authentication
     * @param {*} queryData 
     * @param {*} paramsData 
     * @returns 
     */
    async getProfileImg(requestData, paramsData) {
        try {
            let getUserQuery = {
                'email': paramsData.email
            };

            let userData = await this.authModel.getUserData(getUserQuery);

            if (!userData) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ACCONUT_NOT_FOUND');
            }

            // condition to restrict customer to do cross app login and allowing organizer and staff to do cross login
            if (userData.user_type === commonConstants.USER_TYPE.CUSTOMER && userData.user_type !== requestData.user_type) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ACCONUT_NOT_FOUND');

                // condition to restrict scanner to do login from organizer's route
            } else if (userData.user_type === commonConstants.USER_TYPE.SCANNER && requestData.user_type === commonConstants.USER_TYPE.ORGANIZER) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ACCONUT_NOT_FOUND');
            }

            // set profile image path
            var profileUrl = !userData.user_image_relative_path ||
                userData.is_deleted === commonConstants.STATUS.DELETED ||
                userData.status === commonConstants.STATUS.INACTIVE
                ? folderConstants.DEFAULT.USERS_DEFAULT_IMAGE
                : userData.user_image_relative_path;

            let responseData = {
                profile_image: profileUrl
            }

            // set success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);

        } catch (error) {
            this.logger.error('Error in getProfileImg:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * refresh user access token
     * @param {*} requestHeader 
     * @returns 
     */
    async refreshToken(requestHeader) {
        let refreshToken = requestHeader["refresh-token"];
        try {
            // getting jwt to secret key from azure
            const secretKey = await this.azureKeyVault.getKeyVaultValue(commonConstants.JWT_SECRET_KEY);

            // verify refreshToken
            let decodedPayload = Jwt.verify(refreshToken, secretKey),
                refreshTokenRefreshBeforeMinutes = process.env.JWT_REFRESH_TOKEN_REFRESH_BEFORE_MINUTES;

            if (!decodedPayload.is_refresh_token || !decodedPayload.app_type) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TOKEN');
            }

            // decrypt user id
            const userId = await this.commonHelpers.decrypt(decodedPayload.user_id);

            const isValidUser = await this.authModel.isValidUser(userId);
            if (isValidUser.status === commonConstants.STATUS.INACTIVE || isValidUser.is_deleted === commonConstants.STATUS.DELETED) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TOKEN');
            }

            // fetch user details
            let userDetail = await this.authModel.fetchLoginResponseDetails({ "id": userId });

            if (decodedPayload.device_id !== requestHeader["device-id"]) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TOKEN');
            }

            // Prepare token data
            const tokenData = {
                "user_id": decodedPayload.user_id,
                "device_id": requestHeader["device-id"],
                'app_type': decodedPayload.app_type
            }

            // get refresh token expair time
            const refreshTokenExpireTime = await this.commonHelpers.getTokenExpireTime(refreshToken);

            // Generate new refresh token if its expiration time is less than or equal to 7 days (10080 minutes)
            if (refreshTokenExpireTime.tokenExpireMinutes <= refreshTokenRefreshBeforeMinutes) {

                const refreshTokenData = {
                    ...tokenData,
                    "is_refresh_token": true
                }

                // generate new refresh token
                refreshToken = await this.JwtAuthSecurity.generateJwtToken(refreshTokenData, true);
            }

            // set user type in token data
            tokenData.user_type = userDetail.user_type;

            // set organization id if user not customer
            if (userDetail.user_type !== commonConstants.USER_TYPE.CUSTOMER) {
                tokenData.organization_id = await this.commonHelpers.encrypt(userDetail.organization_id)
            }

            // generate new access token
            const token = await this.JwtAuthSecurity.generateJwtToken(tokenData);

            // get token expire time
            const tokenExpireTime = await this.commonHelpers.getTokenExpireTime(token);

            // Prepare response data
            const responseData = {
                "token": token,
                "token_expire_time": tokenExpireTime,
                "refresh_token": refreshToken
            }

            // set success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);

        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                // Token has expired, but we can still access the payload
                let decodedPayload = Jwt.decode(refreshToken);

                // decrypt user id
                const userId = await this.commonHelpers.decrypt(decodedPayload.user_id);

                // logout method call here to delete session where(userId, appType) match
                
                await this.authModel.logoutUser(userId, decodedPayload.app_type);

                // send logout response 
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TOKEN');

            } else {
                // Failed to generate JWT token due to invalid refresh token
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CREATE_JWT_TOKEN_FAILED');
            }
        }

    }



    /**
     * expire user's session
     * @param {*} requestHeader 
     * @returns 
     */
    async logoutUser(requestHeader) {
        try {
            let accessToken = requestHeader["access-token"];

            // getting jwt to secret key from azure
            const secretKey = await this.azureKeyVault.getKeyVaultValue(commonConstants.JWT_SECRET_KEY);

            // verify refreshToken
            let decodedPayload = Jwt.verify(accessToken, secretKey);

            await this.authModel.logoutUser(decodedPayload.device_id, decodedPayload.app_type);
            
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in logout:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * validate staff secret code
     * @param {*} paramsData 
     * @returns 
     */
    async validateStaffSecretCode(paramsData) {
        try {
            const result = await this.checkStaffEncryptedDetails(paramsData);
            if (result.status_code === StatusCodes.BAD_REQUEST) {
                return result;
            }
            
            const staffRole = parseInt(result.decrypt_secret_code.role);

            // set userType
            const userType = staffRole === commonConstants.STAFF_ROLE.SCANNER
                ? commonConstants.USER_TYPE.SCANNER
                : commonConstants.USER_TYPE.ORGANIZER;

            const response = { 'userType': userType }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', response);
        } catch (error) {
            this.logger.error('Error in validateStaffSecretCode:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

}

module.exports = authService;