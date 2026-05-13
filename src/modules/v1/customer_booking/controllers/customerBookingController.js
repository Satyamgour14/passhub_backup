class customerBookingController {

    constructor({ customerBookingService, responseHandler }) {
        this.customerBookingService = customerBookingService;
        this.responseHandler = responseHandler;
    }

    // add tickets controller
    async addTickets(req, res) {
        const returnData = await this.customerBookingService.addTickets(req.body, req.user, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // delete pending tickets controller
    async deletePendingTicket(req, res) {
        const returnData = await this.customerBookingService.deletePendingTicket(req.params.bookingId);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // create payment intent controller
    async createPaymentIntent(req, res) {
        const returnData = await this.customerBookingService.initiatePayment(req.body, req.user, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // confirm payment controller
    async confirmPaymentAndBooking(req, res) {
        const returnData = await this.customerBookingService.confirmPaymentAndBooking(req.body, req.user, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    async sellTickets(req, res) {
        const returnData = await this.customerBookingService.sellTickets(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    async verifyTransaction(req, res) {
        const returnData = await this.customerBookingService.verifyTransaction(req.params);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    async getPaymentBreakdown(req, res) {
        const returnData = await this.customerBookingService.getPaymentBreakdownService(req.query, req.user, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = customerBookingController;
