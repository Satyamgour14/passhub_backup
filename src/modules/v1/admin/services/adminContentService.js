import { StatusCodes } from "http-status-codes";
import commonConstants from "~/constants/commonConstants";
class adminContentService {

    constructor({ adminContentModel, logger, commonHelpers, DateTimeUtil }) {
        this.adminContentModel = adminContentModel;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.DateTimeUtil = DateTimeUtil;
    }


    /**
     * Service for fetch static content service for Admin.
     * @param {*} requestParams 
     * @returns 
     */
    
    async getAdminStaticPageContentData(requestParams) {
        try {
            const appTypeKeyName = requestParams.app_type.toUpperCase();
            const appType = commonConstants.USER_TYPE[appTypeKeyName];

            // Fetch page content data.
            const condition = {
                page_type: requestParams.page_type, 
                app_type: appType,
                language: requestParams.language 
            };
            const fetchStaticContent = await this.adminContentModel.getContentData(condition);

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', fetchStaticContent);

        } catch (error) {
            this.logger.error('Error in getAdminStaticPageContentData:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Service for update content page.
     * @param {*} requestUser 
     * @param {*} requestBody 
     * @returns 
     */
    async updateStaticPageContentData(requestUser, requestBody) {
        try {
            const appTypeKeyName = requestBody.app_type.toUpperCase();
            const appType = commonConstants.USER_TYPE[appTypeKeyName];
            //prepare content object
            const contentObj = {
                'page_content': requestBody.content,
                'page_type': requestBody.page_type,
                'admin_id': requestUser.admin_id,
                'app_type': appType,
                'language': requestBody.language,
                'currentDateTime': this.DateTimeUtil.getCurrentDateTime(),
            }

            const fetchContentPage = await this.adminContentModel.getContentData(contentObj);
            if (fetchContentPage) {
                // Update contents data.
                await this.adminContentModel.setContentPage(contentObj);
            } else {
                // Insert contents data.
                await this.adminContentModel.saveContentPage(contentObj);
            }

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in updateStaticPageContentData:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Create service for static content page for API.
     * @param {*} requestParams 
     * @returns 
     */
    async getStaticPageContentData(requestParams) {
        try { 
            const appTypeKeyName = requestParams.app_type.toUpperCase();
            const appType = commonConstants.USER_TYPE[appTypeKeyName];

            const condition = {
                page_type: requestParams.page_type, 
                app_type: appType, 
                language: requestParams.language 
            };

            // Fetch page content data.
            const fetchStaticContent = await this.adminContentModel.getContentData(condition);

            // Replace title name.
            const originalString = requestParams.page_type;
            const replacedString = originalString.replace(/_/g, " ");
            const contentTitle = replacedString.charAt(0).toUpperCase() + replacedString.slice(1);

            const returnContentData = {
                'title': contentTitle,
                'content': fetchStaticContent.content
            }

            return returnContentData;

        } catch (error) {
            this.logger.error('Error in getStaticPageContentData:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }
}

module.exports = adminContentService;