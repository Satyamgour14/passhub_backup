class adminOrganizerController {

    constructor({ adminOrganizerService, responseHandler }) {
        this.adminOrganizerService = adminOrganizerService;
        this.responseHandler = responseHandler
    }

    /**
     * Create controller for organizer list records.
     * @param {*} req 
     * @param {*} res  
     */
    async getOrganizers(req, res) {
        const returnData = await this.adminOrganizerService.getOrganizers(req.query);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create controller for organizer details.
     * @param {*} req 
     * @param {*} res  
     */
    async organizerDetails(req, res) {
        const returnData = await this.adminOrganizerService.organizerDetails(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create controller for admin organizer favourite list.
     * @param {*} req 
     * @param {*} res  
     */
    async getUsersFavoritingOrganization(req, res) {
        const returnData = await this.adminOrganizerService.getUsersFavoritingOrganization(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create controller for admin organizer transaction list.
     * @param {*} req 
     * @param {*} res  
     */
    async getOrganizerTransactions(req, res) {
        const returnData = await this.adminOrganizerService.getOrganizerTransactions(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create controller for admin organizer staff list.
     * @param {*} req 
     * @param {*} res  
     */
    async getOrganizationsStaff(req, res) {
        const returnData = await this.adminOrganizerService.getOrganizationsStaff(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create controller for change organizer active/inactive status.
     * @param {*} req 
     * @param {*} res  
     */
    async changeOrganizerStatus(req, res) {
        const returnData = await this.adminOrganizerService.changeOrganizerStatus(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = adminOrganizerController;