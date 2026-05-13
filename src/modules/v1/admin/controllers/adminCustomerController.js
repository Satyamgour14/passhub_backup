class adminCustomerController {

    constructor({ adminCustomerService, responseHandler }) {
        this.adminCustomerService = adminCustomerService;
        this.responseHandler = responseHandler
    }

    /**
     * Create controller for customer list record. 
     * @param {*} req 
     * @param {*} res  
     */
    async getCustomers(req, res) {
        const returnData = await this.adminCustomerService.getCustomers(req.query);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create controller for customer details. 
     * @param {*} req 
     * @param {*} res  
     */
    async customerDetails(req, res) {
        const returnData = await this.adminCustomerService.customerDetails(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create controller for admin customer's joind events.
     * @param {*} req 
     * @param {*} res  
     */
    async getCustomerPurchasedEvents(req, res) {
        const returnData = await this.adminCustomerService.getCustomerPurchasedEvents(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create controller for admin customer favourite list.
     * @param {*} req 
     * @param {*} res  
     */
    async getCustomersFavourites(req, res) {
        const returnData = await this.adminCustomerService.getCustomersFavourites(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create controller for change customer active/inactive status.
     * @param {*} req 
     * @param {*} res  
     */
    async changeCustomerStatus(req, res) {
        const returnData = await this.adminCustomerService.changeCustomerStatus(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = adminCustomerController;