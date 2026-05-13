class customerEventsController {

    constructor({ customerEventService, responseHandler }) {
        this.customerEventService = customerEventService;
        this.responseHandler = responseHandler;
    }

    /**
     * Customer event details function.
     * @param {*} req 
     * @param {*} res 
     */
    async customerEventDetails(req, res) {

        const returnData = await this.customerEventService.customerEventDetails(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Event tickets for booking function.
     * @param {*} req 
     * @param {*} res 
     */
    async eventsTickets(req, res) {

        const returnData = await this.customerEventService.fetchEventsTickets(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Function for fetch home events list.
     * @param {*} req 
     * @param {*} res 
     */
    async home(req, res) {

        const returnData = await this.customerEventService.fetchHomeData(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    /**
     * save event feedbacks
     * @param {*} req 
     * @param {*} res 
     */
    async eventFeedbacks(req, res) {
        const returnData = await this.customerEventService.eventFeedbacks(req.body, req.params, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = customerEventsController;