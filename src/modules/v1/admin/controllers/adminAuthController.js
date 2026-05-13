class adminAuthController {

    constructor({ adminAuthService, responseHandler }) {
        this.adminAuthService = adminAuthService;
        this.responseHandler = responseHandler
    }

    // login controller
    async login(req, res) {
        const returnData = await this.adminAuthService.normalLoginService(req.body, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // signup controller
    async signup(req, res) {
        const returnData = await this.adminAuthService.signup(req, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Logout controller
    async logout(req, res) {
        const returnData = await this.adminAuthService.logout(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Forgot password
    async forgotPassword(req, res) {
        const returnData = await this.adminAuthService.forgotPassword(req.body);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // reset new password
    async resetPassword(req, res) {
        const returnData = await this.adminAuthService.resetPassword(req.body);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = adminAuthController;