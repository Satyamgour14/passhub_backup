class notificationController {

    constructor({ notificationService, responseHandler }) {
        this.notificationService = notificationService;
        this.responseHandler = responseHandler;
    }
    
    /**
     * fetch notification list 
     * @param {*} req 
     * @param {*} res 
     */    
    async fetchNotificationList(req, res) {
        const returnData = await this.notificationService.fetchNotificationList(req.user, req.query, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * update notification read status
     * @param {*} req 
     * @param {*} res 
     */
    async updateNotificationReadStatus(req, res) {
        const returnData = await this.notificationService.updateNotificationReadStatus(req.user, req.body);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = notificationController;
