
class cronJobsController {
    
    constructor({ cronJobsService, responseHandler }) {
        this.cronJobsService = cronJobsService;
        this.responseHandler = responseHandler;
    }


    async deleteAllPendingTickets(req, res) {
        const returnData = await this.cronJobsService.deleteAllPendingTickets();
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    async deleteNotifications(req, res) {
        const returnData = await this.cronJobsService.deleteNotifications();
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}
module.exports = cronJobsController;