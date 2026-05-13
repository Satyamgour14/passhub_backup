class authController {

    constructor({ authService, responseHandler }) {
        this.authService = authService;
        this.responseHandler = responseHandler
    }

    // login controller
    async login(req, res) {
        const returnData = await this.authService.normalLoginService(req.body, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // normal & social signup controller
    async normalSignup(req, res) {
        const returnData = await this.authService.normalSignupService(req.body, req.files, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    //Forgot password through mail
    async forgotPassword(req, res) {
        const returnData = await this.authService.forgotPasswordService(req.body);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Reset password
    async resetPassword(req, res) {
        const returnData = await this.authService.resetPassword(req.body);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // get user profile picture without authentication
    async getProfileImg(req, res) {
        const returnData = await this.authService.getProfileImg(req.query, req.params);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // refresh token
    async refreshToken(req, res) {
        const returnData = await this.authService.refreshToken(req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Session expire 
    async logout(req, res) {
        const returnData = await this.authService.logoutUser(req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // validate staff secret code 
    async validateStaffSecretCode(req, res) {
        const returnData = await this.authService.validateStaffSecretCode(req.params);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = authController;

