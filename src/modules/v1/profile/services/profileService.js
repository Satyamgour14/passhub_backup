import Path from "path";
import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
import folderConstants from "~/constants/folderConstants";

class profileService {

    constructor({ AzureBlobStorage, ProfileModel, logger, commonHelpers, DateTimeUtil }) {
        this.AzureBlobStorage = AzureBlobStorage;
        this.ProfileModel = ProfileModel;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.DateTimeUtil = DateTimeUtil;
        this.commonHelpers.setAzureBlobStorageConfig(this.AzureBlobStorage);
    }


    // Method to validate file size and extension
    async validateImageFile(imageFile) {

        const imageFileArray = Array.isArray(imageFile) ? imageFile : [imageFile];

        if (imageFileArray.length > commonConstants.UPLOAD.MAX_LIMIT) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'MAX_UPLOAD_LIMIT');
        }

        for (const imageObj of imageFileArray) {

            if (imageObj.size >= commonConstants.IMAGE.MAX_SIZE) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PICTURE_SIZE_LIMIT');
            }

            const extensionName = Path.extname(imageObj.name).toLowerCase(),
                allowedExtention = commonConstants.IMAGE.EXTENSIONS;

            if (!allowedExtention.includes(extensionName)) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EXTENTION_FILE');
            }
        }

        return null;
    }


    async uploadProfileImage(profileImage, currentProfileUrl, profileImageUploadPath) {
        
        if (currentProfileUrl != '') {
            await this.AzureBlobStorage.deleteFile(currentProfileUrl, profileImageUploadPath);
        }

        // upload new profile image
        let uploadProfile = await this.AzureBlobStorage.uploadFile(profileImage, profileImageUploadPath);
        return uploadProfile.name;
    }


    /**
     * update organizer profile
     * @param {*} requestBody 
     * @param {*} userData 
     */
    async updateOrganizerProfile(requestBody, requestFiles, userData) {
        try {
            let userQuery = {
                'email': requestBody.email,
                'userId': userData.user_id
            }

            const emailExists = await this.ProfileModel.isEmailAssignableToUser(userQuery);
            if (emailExists) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_EXIST');
            }

            let oldProfile = await this.ProfileModel.fetchUserDetails({ 'id': userData.user_id });
            let profileImageUrl = oldProfile.user_image_relative_path;

            if (requestFiles) {

                if (requestFiles.gallery_img != undefined) {

                    const galleryImages = requestFiles.gallery_img;

                    const validationError = await this.validateImageFile(galleryImages);
                    if (validationError) {
                        return validationError;
                    }
                }

                if (requestFiles.profile_image != undefined) {
                    const profileImage = requestFiles.profile_image;

                    const validationError = await this.validateImageFile(profileImage);
                    if (validationError) {
                        return validationError;
                    }

                    profileImageUrl = await this.uploadProfileImage(
                        profileImage,
                        profileImageUrl,
                        folderConstants.ORGANIZER.PROFILE
                    );
                }
            }

            const updateProfileResult = await this.ProfileModel.updateOrganizerProfile(
                requestBody, 
                profileImageUrl,
                userData,
                this.DateTimeUtil.getCurrentDateTime()
            );            
            if (!updateProfileResult) {
                return await this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
            }

            // logic to remove organizer gallery images
            if (requestBody.delete_gallery_img_id) {

                let delete_gallery_img_id_arr = requestBody.delete_gallery_img_id.split(',');

                let decrypted_delete_gallery_ids = delete_gallery_img_id_arr.map((id) => {
                    return this.commonHelpers.decrypt(id);
                });

                const delete_gallery_img_id = decrypted_delete_gallery_ids.join(',');

                const imgQueryObj = {
                    "imgIds": delete_gallery_img_id,
                    "organizerId": userData.user_id
                }

                const getGalleryImgArray = await this.ProfileModel.fetchGalleryImageNames(imgQueryObj);
                getGalleryImgArray.forEach(element => {
                    // delete img from azure storage
                    this.AzureBlobStorage.deleteFile(element.gallery_image_relative_path, folderConstants.ORGANIZER.GALLERY);
                    // delete img from table
                    this.ProfileModel.removeGalleryImage(element.id, userData.user_id);
                });
            }

            // logic to save organizer gallery image
            if (requestFiles && requestFiles.gallery_img) {

                const galleryImages = Array.isArray(requestFiles.gallery_img) ? requestFiles.gallery_img : [requestFiles.gallery_img];

                const saveGalleryArray = [];
                for (const imageFile of galleryImages) {
                    const galleryUploaded = await this.AzureBlobStorage.uploadFile(imageFile, folderConstants.ORGANIZER.GALLERY);

                    saveGalleryArray.push({
                        'organizer_id': userData.user_id,
                        'uploaded_at': this.DateTimeUtil.getCurrentDateTime(),
                        'image_name': galleryUploaded.name
                    });
                }
                await this.ProfileModel.storeOrganizerGalleryImage(saveGalleryArray);
            }
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
        } catch (error) {
            this.logger.error('Error in edit profile', error);
            return await this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    async updateCustomerProfile(requestBody, requestFiles, userData){
        try {
            let userQuery = {
                'email': requestBody.email,
                'userId': userData.user_id
            }

            const emailExists = await this.ProfileModel.isEmailAssignableToUser(userQuery);
            if (emailExists) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_EXIST');
            }

            let oldProfile = await this.ProfileModel.fetchUserDetails({ 'id': userData.user_id });
            let profileImageUrl = oldProfile.user_image_relative_path;

            if (requestFiles && requestFiles.profile_image) {
                const profileImage = requestFiles.profile_image;

                const validationError = await this.validateImageFile(profileImage);
                if (validationError) {
                    return validationError;
                }

                profileImageUrl = await this.uploadProfileImage(
                    profileImage, 
                    profileImageUrl,
                    folderConstants.CUSTOMER.PROFILE
                );
            }

            let updateObj = {
                "firstName": requestBody.first_name,
                "lastName": requestBody.last_name,
                "email": requestBody.email,
                "userImageRelativePath": profileImageUrl,
                "updatedAt": this.DateTimeUtil.getCurrentDateTime()
            }            

            const updateResult = await this.ProfileModel.updateCustomerProfile(updateObj, userData.user_id)
            if (!updateResult) {
                return await this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
            }

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
        } catch (error) {
            this.logger.error('Error in updateCustomerProfile', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    // Update customer profile location services.
    async updateCustomerLocation(req) {
        try {
            const isValid = await this.ProfileModel.checkIfValidCustomer(req.user.user_id);
            if (!isValid) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_CUSTOMER')
            }

            const updateObj = {
                address: req.body.address,
                latitude: req.body.latitude,
                longitude: req.body.longitude,
                city: req.body.city,
                state: req.body.state,
                state_code: req.body.state_code,
                country: req.body.country,
                postal_code: req.body.postal_code,
                updated_at: this.DateTimeUtil.getCurrentDateTime(),
                user_id: req.user.user_id
            }

            const updationResult = await this.ProfileModel.updateCustomerLocationDetails(updateObj);
            if (!updationResult) {
                return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
            }

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
        } catch (error) {
            this.logger.error('Error in UpdateCustomerLocation:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * get organizer profile details
     * @param {*} userData 
     * @returns 
     */
    async getOrganizerProfile(userData) {
        try {
            let getOrganizerDetails = await this.ProfileModel.fetchOrganizerProfile(userData.user_id);
            if (!getOrganizerDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_NOT_FOUND')
            }

            // set organizer profile image path
            const profileImage = !getOrganizerDetails.profile_image
                ? folderConstants.DEFAULT.USERS_DEFAULT_IMAGE
                : getOrganizerDetails.profile_image;

            getOrganizerDetails.profile_image = profileImage;

            // store notification status in the variable and delete from getOrganizerDetails object
            const fetchNotificationStatus = getOrganizerDetails.notification_enable;
            delete getOrganizerDetails.notification_enable;

            const gallery_images = await this.ProfileModel.fetchOrganizerGalleryImages(userData.user_id);
            gallery_images.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id);
            });

            const content = {
                'notification_status': fetchNotificationStatus
            }

            // set success response
            const response = { ...getOrganizerDetails, gallery_images, content }

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS", response);

        } catch (error) {
            this.logger.error('Error in getOrganizerProfile:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Customer profile services.
     * @param {*} req 
     * @returns 
     */
    async customerProfile(req) {
        try {
            // Get userId from token.
            const userId = req.user.user_id

            const fetchCustomerProfileDeatil = await this.ProfileModel.fetchCustomerProfile(userId);
            if (!fetchCustomerProfileDeatil) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_NOT_FOUND')
            }

            const profileImg = !fetchCustomerProfileDeatil.profile_image
                ? folderConstants.DEFAULT.USERS_DEFAULT_IMAGE
                : fetchCustomerProfileDeatil.profile_image;

            fetchCustomerProfileDeatil.profile_image = profileImg;

            const data = {
                "customer_id": await this.commonHelpers.encrypt(fetchCustomerProfileDeatil.customer_id),
                "first_name": fetchCustomerProfileDeatil.first_name,
                "last_name": fetchCustomerProfileDeatil.last_name,
                "email": fetchCustomerProfileDeatil.email,
                "profile_image": fetchCustomerProfileDeatil.profile_image,
                "address": fetchCustomerProfileDeatil.address,
                "latitude": fetchCustomerProfileDeatil.latitude,
                "longitude": fetchCustomerProfileDeatil.longitude,
                "city": fetchCustomerProfileDeatil.city,
                "state": fetchCustomerProfileDeatil.state,
                "state_code": fetchCustomerProfileDeatil.state_code,
                "country": fetchCustomerProfileDeatil.country,
                "postal_code": fetchCustomerProfileDeatil.postal_code,
                "signup_type": fetchCustomerProfileDeatil.signup_type,
                "content": {
                    'notification_status': fetchCustomerProfileDeatil.notification_enable
                }
            }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS", data);

        } catch (error) {
            this.logger.error('Error in customerProfile:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }



    /**
     * Scanner profile services.
     * @param {*} req 
     * @returns 
     */
    async scannerProfile(req) {
        try {
            // Get userId from token.
            const userId = req.user.user_id

            const fetchScannerProfileDeatil = await this.ProfileModel.fetchScannerProfile(userId);
            if (!fetchScannerProfileDeatil) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_NOT_FOUND');
            }

            const profileImg = !fetchScannerProfileDeatil.profileImage ? folderConstants.DEFAULT.USERS_DEFAULT_IMAGE : fetchScannerProfileDeatil.profileImage;
            fetchScannerProfileDeatil.profileImage = profileImg;

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', fetchScannerProfileDeatil);

        } catch (error) {
            this.logger.error('Error in scanner profile detail', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * link social account
     * @param {*} requestBody 
     * @param {*} userData 
     * @returns 
     */
    async linkSocialAccount(requestBody, userData) {
        try {

            let socialCheckCondition = {
                "socialType": requestBody.social_type,
                "socialKey": requestBody.social_key,
                "userId": userData.user_id
            };

            const socialRecordExists = await this.ProfileModel.checkSocialRecordExistence(socialCheckCondition);
            if (socialRecordExists) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "SOCIAL_ACCOUNT_ALREADY_LINK_WITH_SOCIAL_TYPE");
            }

            // prepare object to fetch social user data
            let condition = {
                'social_key': requestBody.social_key,
                'social_type': requestBody.social_type,
                'user_type': userData.user_type
            }

            const socialUserData = await this.ProfileModel.fetchSocialUserDetails(condition);
            if (socialUserData) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "SOCIAL_ACCOUNT_ALREADY_LINKED");
            }

            // condition to check email existanse
            if (requestBody.social_email) {
                let getUserQuery = { 'email': requestBody.social_email };

                let getUserData = await this.ProfileModel.checkEmailExists(getUserQuery);
                if (getUserData) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "EMAIL_EXIST");
                }
            }

            requestBody.social_email = requestBody.social_email ? requestBody.social_email : null;

            const userDetailsToInsert = {
                'social_email': requestBody.social_email,
                'social_key': requestBody.social_key,
                'social_type': requestBody.social_type,
                'user_id': userData.user_id
            }

            await this.ProfileModel.addSocialUser(userDetailsToInsert);

            return this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS");

        } catch (error) {
            this.logger.error('Error in linkSocialAccount:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * Create services for delete user account.
     * @param {*} req 
     * @returns 
    */
    async deleteUserAccount(req) {
        try {
            const currentDateTime = this.DateTimeUtil.getCurrentDateTime();
            const getDate = this.DateTimeUtil.getCurrentDate();

            if (req.user.organization_id) {
                const result = await this.ProfileModel.checkLiveEventExist(req.user.user_id, req.user.organization_id, getDate);
                if (result) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'YOUR_EVENT_IS_RUNING_CANT_DELETE_ACCOUNT');
                }
            }

            // fetch session before delete user.
            const userSessions = await this.ProfileModel.fetchUsersSessionList(req.user.user_id);

            const result = await this.ProfileModel.markAccountAsDeleted(req.user.user_id, currentDateTime);
            if (!result) {
                return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
            }

            // delete user session from cache
            await this.commonHelpers.deleteUserSessionFromCache(userSessions);

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
        } catch (error) {
            this.logger.error('Error in deleteUserAccount', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * fetch the customer/organizer activites count 
     * @param {*} userData 
     */
    async getUserActivityCount(userData, requestQuery) {
        try {
            let responseData = {};
            if (requestQuery.user_type === commonConstants.USER_TYPE.CUSTOMER) {
                responseData = await this.ProfileModel.fetchCustomerActivityCount(userData.user_id);
            } else if (requestQuery.user_type === commonConstants.USER_TYPE.ORGANIZER) {
                responseData = await this.ProfileModel.fetchOrganizerActivityCount(userData.user_id);
            } else {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_USER_TYPE');
            }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);
        } catch (error) {
            this.logger.error('Error in getUserActivityCount', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * fetch social linked accounts status
     * @param {*} userData 
     * @returns 
     */
    async fetchLinkedSocialAccounts(userData) {
        try {
            const responseData = await this.ProfileModel.fetchLinkedSocialAccounts(userData.user_id);
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);
        } catch (error) {
            this.logger.error('Error in fetchLinkedSocialAccounts', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

}

module.exports = profileService;