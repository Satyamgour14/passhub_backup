import commonConstants from "~/constants/commonConstants";
class profileController {

    constructor({ profileService, responseHandler }) {
        this.profileService = profileService;
        this.responseHandler = responseHandler;
    }

    /**
     * Edit user profile.
     * @param {*} req 
     * @param {*} res 
     */
    async updateProfile(req, res) {
        let returnData = {};
        if (req.body.user_type === commonConstants.USER_TYPE.CUSTOMER) {
            returnData = await this.profileService.updateCustomerProfile(req.body, req.files, req.user);
        }else if(req.body.user_type === commonConstants.USER_TYPE.ORGANIZER){
            returnData = await this.profileService.updateOrganizerProfile(req.body, req.files, req.user);
        }
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Update customer location.
     * @param {*} req 
     * @param {*} res 
     */
    async setCustomerLocation(req, res) {
        const returnData = await this.profileService.updateCustomerLocation(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Get organizer profile details.
     * @param {*} req 
     * @param {*} res 
     */
    async getOrganizerDetails(req, res) {
        const returnData = await this.profileService.getOrganizerProfile(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Get customer profile.
     * @param {*} req 
     * @param {*} res 
     */
    async getCustomerProfile(req, res) {
        const returnData = await this.profileService.customerProfile(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    /**
     * Get scanner profile.
     * @param {*} req 
     * @param {*} res 
     */
    async getScannerProfile(req, res) {
        const returnData = await this.profileService.scannerProfile(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    /**
     * Link social account to user profile.
     * @param {*} req 
     * @param {*} res 
     */
    async connectSocialAccount(req, res) {
        const returnData = await this.profileService.linkSocialAccount(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Delete user account.
     * @param {*} req 
     * @param {*} res 
     */
    async deleteUserAccount(req, res) {
        const returnData = await this.profileService.deleteUserAccount(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    /**
     * Fetch customer activity count.
     * @param {*} req 
     * @param {*} res 
     */
    async getUserActivityCount(req, res) {
        const returnData = await this.profileService.getUserActivityCount(req.user, req.query);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    /**
     * Fetch users linked social accounts.
     * @param {*} req 
     * @param {*} res 
     */
    async fetchLinkedSocialAccounts(req, res) {
        const returnData = await this.profileService.fetchLinkedSocialAccounts(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = profileController;