class adminEventController {

    constructor({ adminEventService, responseHandler }) {
        this.adminEventService = adminEventService;
        this.responseHandler = responseHandler
    }

    // Event controller
    async getEvents(req, res) {
        const returnData = await this.adminEventService.getEvents(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    async eventDetails(req, res) {
        const returnData = await this.adminEventService.eventDetails(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    async deleteEvent(req, res) {
        const returnData = await this.adminEventService.deleteEvent(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    async releaseEventFund(req, res) {
        const returnData = await this.adminEventService.releaseEventFund(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}
module.exports = adminEventController;
