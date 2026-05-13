class customerTicketsController {

    constructor({ customerTicketsService, responseHandler }) {
        this.customerTicketsService = customerTicketsService;
        this.responseHandler = responseHandler;
    }

    // function for get customer ticket list 
    async getCustomerTicketList(req, res) {
        // call a getCustomerTicketList function of customerTicketsService
        const returnData = await this.customerTicketsService.getCustomerTicketList(req.query, req.user, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);

    }


    // function for get ticket details 
    async getCustomerTicketDetails(req, res) {
        // call a getTicketDetails function of customerTicketsService
        const returnData = await this.customerTicketsService.getCustomerTicketDetails(req.params, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // function for share ticket 
    async shareTicket(req, res) {
        // call a shareTicket function of customerTicketsService
        const returnData = await this.customerTicketsService.shareTicket(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


}
module.exports = customerTicketsController;
