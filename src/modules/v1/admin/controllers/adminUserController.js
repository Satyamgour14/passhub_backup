class adminUserController {

    constructor({ adminUserService, responseHandler }) {
        this.adminUserService = adminUserService;
        this.responseHandler = responseHandler
    }

    // Add admin user controller (Sending mail)
    async addAdminUser(req, res) {
        const returnData = await this.adminUserService.addAdminUser(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create controller for admin user list.
     * @param {*} req 
     * @param {*} res 
     */
    async getAdminUsers(req, res) {
        const returnData = await this.adminUserService.getAdminUsers(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Create controller for change admin user role. 
     * @param {*} req 
     * @param {*} res 
     */
    async changeAdminUserRole(req, res) {
        const returnData = await this.adminUserService.changeAdminUserRole(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = adminUserController;
