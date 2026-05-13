import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
import folderConstants from '~/constants/folderConstants';

class settingsService {

    constructor({ settingsModel, passwordHash, logger, commonHelpers, AzureKeyVault }) {
        this.settingsModel = settingsModel;
        this.passwordHash = passwordHash;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.AzureKeyVault = AzureKeyVault;

        this.folderMap = new Map([
            [commonConstants.STATIC_CONTENT.PAGE_NAME.PRIVACYPOLICY, folderConstants.CONTENT.PRIVACY_POLICY],
            [commonConstants.STATIC_CONTENT.PAGE_NAME.TERMSANDCONDITIONS, folderConstants.CONTENT.TERMS_AND_CONDITIONS],
            [commonConstants.STATIC_CONTENT.PAGE_NAME.ABOUTUS, folderConstants.CONTENT.ABOUT_US]
        ]);
    }

    /**
     * Craete service to change password.
     * @param {*} requestBody 
     * @param {*} userData 
     * @returns 
     */
    async changePassword(requestBody, userData) {
        try {
            // Fetch the user's old password for verification
            const userRecord = await this.settingsModel.getPassword(userData.user_id);

            // Verify if the old password matches
            const isMatch = this.passwordHash.compareSync(requestBody.old_password, userRecord.password);

            // set response if password not match
            if (!isMatch) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST,'OLD_PASSWORD_NOT_MATCH');
            }

            // Convert the new password into a hash
            let hashedNewPassword = await this.passwordHash.cryptPassword(requestBody.new_password);

            // Update the user's password with the new hashed password
            await this.settingsModel.setPassword(userData.user_id, hashedNewPassword);
            return this.commonHelpers.prepareResponse(StatusCodes.OK,'SUCCESS')

        } catch (error) {
            this.logger.error('Error in change password', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Created service to save suggestions-improvemnets.
     * @param {*} requestBody 
     * @param {*} userData 
     * @returns 
     */
    async suggestImprovement(requestBody, userData) {
        try {
            // Insert user's suggestions.
            const insertResult = await this.settingsModel.saveSuggestions(userData.user_id, requestBody.description);
            if (!insertResult) {
                return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
            }

            // Return a success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS");

        } catch (error) {
            this.logger.error('Error in suggestImprovement', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Create service to change notification status.
     * @param {*} requestBody 
     * @param {*} userData 
     * @returns 
     */
    async changeNotificationStatus(requestBody, userData) {
        try {
            // Update users notification status.
            const updationResult = await this.settingsModel.setNotificationStatus(userData.user_id, requestBody.notification_status);
            if (!updationResult) {
                return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
            }

            // Return a success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS");

        } catch (error) {
            this.logger.error('Error in changeNotificationStatus', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * Create service function to get currency list
     * @returns 
     */
    async getCurrencyList() {
        try {
            // fetch currency list
            const currencyList = await this.settingsModel.getCurrencyList();
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', currencyList);

        } catch (error) {
            this.logger.error('Error in getCurrencyList:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * Created service to save support.
     * @param {*} requestBody 
     * @param {*} userData 
     * @returns 
     */
    async support(requestBody, userData) {

        try {

            // set response if title length is not between 2 to 50 char.
            if (requestBody.title.length < commonConstants.SUPPORT.TITLE.MIN_LENGTH || requestBody.title.length > commonConstants.SUPPORT.TITLE.MAX_LENGTH) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SUPPORT_TITLE_LENGTH_INVALID');
            }

            // set response if description length is not between 2 to 500 char.
            if (requestBody.description.length < commonConstants.SUPPORT.DESCRIPTION.MIN_LENGTH || requestBody.description.length > commonConstants.SUPPORT.DESCRIPTION.MAX_LENGTH) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SUPPORT_DESCRIPTION_LENGTH_INVALID');
            }

            await this.settingsModel.saveSupport(userData.user_id, requestBody.title, requestBody.description);

            // Return a success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');


        } catch (error) {
            this.logger.error('Error in support', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    async changeLanguage(requestBody, userData) {
        try {
            const result = await this.settingsModel.changeLanguage({
                'userId': userData.user_id,
                'language': requestBody.language
            });
            
            if (!result) {
                return await this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
            }
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
        } catch (error) {
            this.logger.error('Error in changeLanguage', error);
            return await this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /** 
     * fetch static content type
     * @param {*} requestQuery 
     * @returns 
     */
    async getStaticContentUrl(requestQuery) {
        try {
            const contentType = requestQuery.contentType;
            const getPageUrl = this.folderMap.get(contentType);
            if (!getPageUrl) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_CONTENT_TYPE');
            }

            // default app type customer
            const app_type = requestQuery.app_type;
            const language = requestQuery.language || commonConstants.ALLOWED_LANGUAGES[0];
            const pageUrl = `${getPageUrl}/${app_type}/${language}`;

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { pageUrl });
        } catch (error) {
            this.logger.error('Error in getStaticContentUrl:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * function to get app required constant and KVs
     * @returns 
     */
    async getAppRequiredData() {
        try {
            let appRequiredData = {
                'gallery_image_max_limit': commonConstants.UPLOAD.MAX_LIMIT,
                'max_ticket_purchase_limit': commonConstants.TICKET.MAX_PURCHASE_LIMIT
            }

            const appRequiredKvKeys = commonConstants.APP_REQUIRED_KV;
            for (const key of appRequiredKvKeys) {
                const value = await this.AzureKeyVault.getKeyVaultValue(key);
                appRequiredData[key] = value;
            }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', appRequiredData);
        } catch (error) {
            this.logger.error('Error in getAppRequiredData:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }
}

module.exports = settingsService;