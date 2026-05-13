class cardController {

    constructor({ cardService, responseHandler }) {
        this.cardService = cardService;
        this.responseHandler = responseHandler;
    }

    /**
     * Function for add customer cards.
     * @param {*} req 
     * @param {*} res 
     */
    async addCustomerCards(req, res) {

        const returnData = await this.cardService.addCustomerCards(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Function for customer card list.
     * @param {*} req 
     * @param {*} res 
     */
    async customerCardsList(req, res) {

        const returnData = await this.cardService.customerCardsList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Function for delete customer cards.
     * @param {*} req 
     * @param {*} res 
     */
    async deleteCustomerCards(req, res) {

        const returnData = await this.cardService.deleteCustomerCards(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Functions for update customer cards.
     * @param {*} req 
     * @param {*} res 
     */
    async updateCustomerCards(req, res) {

        const returnData = await this.cardService.updateCustomerCards(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = cardController;