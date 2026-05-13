import path from "path";
import { LocalStorage } from "node-localstorage";
var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    adminAuthController = container.resolve("adminAuthController"),
    adminAuthService = container.resolve("adminAuthService"),
    adminController = container.resolve("adminController"),
    adminService = container.resolve("adminService"),
    adminUserController = container.resolve("adminUserController"),
    adminUserService = container.resolve("adminUserService"),
    responseHandler = container.resolve("responseHandler");

// Import and mock dependencies
jest.mock('../../../../../../modules/v1/admin/services/adminAuthService');
jest.mock('../../../../../../modules/v1/admin/services/adminService');
jest.mock('../../../../../../modules/v1/admin/services/adminUserService');
jest.mock('../../../../../../middlewares/responseHandler');

// Common test data
const req = { body: {}, headers: {} };
const res = {};

// Create controller for admin normal login.
describe('unit testing for adminAuthController/login', () => {

    it('handle a successful login response', async () => {
        // Mock the adminAuthService's normalLoginService
        await adminAuthService.normalLoginService.mockResolvedValue(successResponse);
        await adminAuthController.login(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the adminAuthService's normalLoginService
        await adminAuthService.normalLoginService.mockResolvedValue(badRequestResponse);
        await adminAuthController.login(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminAuthService.normalLoginService.mockResolvedValue(internalServerError);
        await adminAuthController.login(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for admin dashboard.
describe('unit testing for adminController/dashboard', () => {

    it('handle a successful dashboard response', async () => {
        await adminService.dashboard.mockResolvedValue(successResponse);
        await adminController.dashboard(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('should handle internal server error', async () => {
        await adminService.dashboard.mockResolvedValue(internalServerError);
        await adminController.dashboard(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller to add sub admin.
describe('unit testing for adminUserController/addAdminUser', () => {

    it('handle a successful addAdminUser response', async () => {
        await adminUserService.addAdminUser.mockResolvedValue(successResponse);
        await adminUserController.addAdminUser(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await adminUserService.addAdminUser.mockResolvedValue(badRequestResponse);
        await adminUserController.addAdminUser(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminUserService.addAdminUser.mockResolvedValue(internalServerError);
        await adminUserController.addAdminUser(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for sub admin social/normal signup.
describe('unit testing for adminAuthController/signup', () => {

    it('handle a successful sub admin signup response', async () => {
        await adminAuthService.signup.mockResolvedValue(successResponse);
        await adminAuthController.signup(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await adminAuthService.signup.mockResolvedValue(badRequestResponse);
        await adminAuthController.signup(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminAuthService.signup.mockResolvedValue(internalServerError);
        await adminAuthController.signup(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for admin logout.
describe('unit testing for adminAuthController/logout', () => {

    it('handle a successful admin logout response', async () => {
        await adminAuthService.logout.mockResolvedValue(successResponse);
        await adminAuthController.logout(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('should handle internal server error', async () => {
        await adminAuthService.logout.mockResolvedValue(internalServerError);
        await adminAuthController.logout(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


// Unit test cases for admin auth controller's forgot-password function.
describe('unit testing for admin AuthController/forgotPassword', () => {

    it('handle a successful admin forgotPassword response', async () => {
        await adminAuthService.forgotPassword.mockResolvedValue(successResponse);
        await adminAuthController.forgotPassword(req.body, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('should handle bad request response', async () => {
        await adminAuthService.forgotPassword.mockResolvedValue(badRequestResponse);
        await adminAuthController.forgotPassword(req.body, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminAuthService.forgotPassword.mockResolvedValue(internalServerError);
        await adminAuthController.forgotPassword(req.body, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


// Unit test cases for admin auth controller's reset-password function.
describe('unit testing for admin AuthController/resetPassword', () => {

    it('handle a successful admin resetPassword response', async () => {
        await adminAuthService.resetPassword.mockResolvedValue(successResponse);
        await adminAuthController.resetPassword(req.body, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('should handle bad request response', async () => {
        await adminAuthService.resetPassword.mockResolvedValue(badRequestResponse);
        await adminAuthController.resetPassword(req.body, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminAuthService.resetPassword.mockResolvedValue(internalServerError);
        await adminAuthController.resetPassword(req.body, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for sub admin user management list.
describe('unit testing for adminUserController/getAdminUsers', () => {

    it('handle a successful user management list response', async () => {
        await adminUserService.getAdminUsers.mockResolvedValue(successResponse);
        await adminUserController.getAdminUsers(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('should handle internal server error', async () => {
        await adminUserService.getAdminUsers.mockResolvedValue(internalServerError);
        await adminUserController.getAdminUsers(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller to change sub admin role.
describe('unit testing for adminUserController/changeAdminUserRole', () => {

    it('handle a successful change user management role response', async () => {
        await adminUserService.changeAdminUserRole.mockResolvedValue(successResponse);
        await adminUserController.changeAdminUserRole(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('should handle bad request response', async () => {
        await adminUserService.changeAdminUserRole.mockResolvedValue(badRequestResponse);
        await adminUserController.changeAdminUserRole(req.body, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminUserService.changeAdminUserRole.mockResolvedValue(internalServerError);
        await adminUserController.changeAdminUserRole(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

describe('unit testing for adminController/changePassword', () => {

    it('handle success response', async () => {
        await adminService.changePassword.mockResolvedValue(successResponse);
        await adminController.changePassword(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await adminService.changePassword.mockResolvedValue(badRequestResponse);
        await adminController.changePassword(req.body, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        await adminService.changePassword.mockResolvedValue(internalServerError);
        await adminController.changePassword(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

