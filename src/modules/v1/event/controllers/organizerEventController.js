class eventController {

    // Constructor function for initializing dependencies
    constructor({ organizerEventService, responseHandler }) {
        this.organizerEventService = organizerEventService;
        this.responseHandler = responseHandler;
    }

    // create new event
    async createEvent(req, res) {
        const returnData = await this.organizerEventService.createEvent(req.body, req.user, req.files);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // organizer event list
    async organizerEventList(req, res) {
        const returnData = await this.organizerEventService.organizerEventListService(req.query, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // edit event details
    async editEventDetails(req, res) {
        const returnData = await this.organizerEventService.editEventDetails(req.body, req.files, req.user, req.params);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    //promot event
    async promoteEvent(req, res) {
        const returnData = await this.organizerEventService.promoteEvent(req.params, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // delete event
    async deleteEvent(req, res) {
        const returnData = await this.organizerEventService.deleteEvent(req.params, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // get organizer event details with ticket
    async organizerEventDetails(req, res) {
        const returnData = await this.organizerEventService.organizerEventDetails(req.params, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // create duplicate of draft event
    async createDuplicateEvent(req, res) {
        const returnData = await this.organizerEventService.createDuplicateEvent(req.params, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // edit ticket details
    async editTicketDetails(req, res) {
        const returnData = await this.organizerEventService.editTicketDetails(req.body, req.user, req.params);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // change ticket status
    async changeTicketStatus(req, res) {
        const returnData = await this.organizerEventService.changeTicketStatus(req.body, req.params);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // delete ticket
    async deleteTicket(req, res) {
        const returnData = await this.organizerEventService.deleteTicket(req.params, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Create function for get event dashboard details.
    async getEventDashboardDetails(req, res) {
        const returnData = await this.organizerEventService.getEventDashboardDetails(req.params, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // fetch ticket list for scanner app
    async fetchEventsTicketList(req, res) {
        const returnData = await this.organizerEventService.fetchEventsTicketList(req.params);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}
module.exports = eventController;