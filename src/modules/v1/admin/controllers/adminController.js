class adminController {

    constructor({ adminService, responseHandler }) {
        this.adminService = adminService;
        this.responseHandler = responseHandler
    }

    // dashboard controller
    async dashboard(req, res) {
        const returnData = await this.adminService.dashboard();
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    async changePassword(req, res) {
        const returnData = await this.adminService.changePassword(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}
module.exports = adminController;
