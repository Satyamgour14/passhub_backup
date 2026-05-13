import commonConstants from "~/constants/commonConstants";
import { StatusCodes } from "http-status-codes";

class settingsController {
    constructor({ settingsService, responseHandler, commonHelpers }) {
        this.settingsService = settingsService;
        this.responseHandler = responseHandler;
        this.commonHelpers = commonHelpers;
    }

    /**
     * Create function for change password.
     * @param {*} req 
     * @param {*} res 
     */
    async changePassword(req, res) {
        const returnData = await this.settingsService.changePassword(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create function for suggest improvement.
     * @param {*} req 
     * @param {*} res 
     */
    async suggestImprovement(req, res) {
        const returnData = await this.settingsService.suggestImprovement(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create function for change notification status.
     * @param {*} req 
     * @param {*} res 
     */
    async changeNotificationStatus(req, res) {
        const returnData = await this.settingsService.changeNotificationStatus(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create function to return constant value.
     * @param {*} req 
     * @param {*} res 
     */
    async constantsData(req, res) {
        const returnData = await this.settingsService.getAppRequiredData();
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create function to fetch allowed currency list 
     * @param {*} req 
     * @param {*} res 
     */
    async getCurrencyList (req, res) {
        const returnData  = await this.settingsService.getCurrencyList();
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create function to save support
     * @param {*} req 
     * @param {*} res 
     */
    async support (req, res) {
        const returnData  = await this.settingsService.support(req.body,req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    /**
     * Create funtion to change user language
     * @param {*} req 
     * @param {*} res 
     */
    async changeLanguage(req, res) {
        const returnData = await this.settingsService.changeLanguage(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    /**
     * create function to fetch static contents
     * @param {*} req 
     * @param {*} res 
     */
    async getStaticContentUrl(req, res) {
        const returnData = await this.settingsService.getStaticContentUrl(req.query);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}


module.exports = settingsController;