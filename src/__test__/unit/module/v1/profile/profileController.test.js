import path from "path";
import { LocalStorage } from "node-localstorage";

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    profileController = container.resolve("profileController"),
    profileService = container.resolve("profileService"),
    responseHandler = container.resolve("responseHandler");

jest.mock('../../../../../modules/v1/profile/services/profileService');
jest.mock('../../../../../middlewares/responseHandler');
jest.mock('../../../../../middlewares/errorHandler');

// Common test data
const req = { body: {}, headers: {} };
const res = {};

// unit test cases for scannerProfile controller function . 
describe('unit testing for profileController/scannerProfile', () => {

    it('handle successful response', async () => {
        // Mock the scannerProfile service function success response.
        await profileService.scannerProfile.mockResolvedValue(successResponse);
        await profileController.getScannerProfile(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the scannerProfile service function bad error response.
        await profileService.scannerProfile.mockResolvedValue(badRequestResponse);
        await profileController.getScannerProfile(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });


    it('handle internal server error', async () => {
        // Mock the scannerProfile service function internal server error response.
        await profileService.scannerProfile.mockResolvedValue(internalServerError);
        await profileController.getScannerProfile(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// unit test cases for delete user account controller function . 
describe('unit testing for profileController/userDeleteAccount', () => {

    it('handle successful response', async () => {
        // Mock the userDeleteAccount service function success response.
        await profileService.deleteUserAccount.mockResolvedValue(successResponse);
        await profileController.deleteUserAccount(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the userDeleteAccount service function bad error response.
        await profileService.deleteUserAccount.mockResolvedValue(badRequestResponse);
        await profileController.deleteUserAccount(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });


    it('handle internal server error', async () => {
        // Mock the userDeleteAccount service function internal server error response.
        await profileService.deleteUserAccount.mockResolvedValue(internalServerError);
        await profileController.deleteUserAccount(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// unit test cases for edit profile controller function . 
describe('unit testing for profileController/updateProfile', () => {

    it('handle successful response', async () => {
        // Mock the editProfile service function success response.
        await profileService.updateCustomerProfile.mockResolvedValue(successResponse);
        await profileController.updateProfile(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the editProfile service function bad error response.
        await profileService.updateCustomerProfile.mockResolvedValue(badRequestResponse);
        await profileController.updateProfile(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });


    it('handle internal server error', async () => {
        // Mock the editProfile service function internal server error response.
        await profileService.updateCustomerProfile.mockResolvedValue(internalServerError);
        await profileController.updateProfile(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// unit test cases for link social account controller function . 
describe('unit testing for profileController/connectSocialAccount', () => {

    it('handle successful response', async () => {
        // Mock the linkSocialAccount service function success response.
        await profileService.linkSocialAccount.mockResolvedValue(successResponse);
        await profileController.connectSocialAccount(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the linkSocialAccount service function bad error response.
        await profileService.linkSocialAccount.mockResolvedValue(badRequestResponse);
        await profileController.connectSocialAccount(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the linkSocialAccount service function internal server error response.
        await profileService.linkSocialAccount.mockResolvedValue(internalServerError);
        await profileController.connectSocialAccount(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

describe('unit testing for profileController/updateProfile', () => {
    it('handle success response for customer', async () => {
        const req = {body: {user_type:1}};
        profileService.updateCustomerProfile.mockResolvedValue(successResponse);
        await profileController.updateProfile(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle success response for organizer', async () => {
        const req = {body: {user_type:2}};
        profileService.updateOrganizerProfile.mockResolvedValue(successResponse);
        await profileController.updateProfile(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });
});

describe('unit testing for profileController/setCustomerLocation', () => {
    it('handle success response', async () => {
        profileService.updateCustomerLocation.mockResolvedValue(successResponse);
        await profileController.setCustomerLocation(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        profileService.updateCustomerLocation.mockResolvedValue(badRequestResponse);
        await profileController.setCustomerLocation(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });
});

describe('unit testing for profileController/getOrganizerDetails', () => {
    it('handle success response', async () => {
        profileService.getOrganizerProfile.mockResolvedValue(successResponse);
        await profileController.getOrganizerDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        profileService.getOrganizerProfile.mockResolvedValue(badRequestResponse);
        await profileController.getOrganizerDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });
});


describe('unit testing for profileController/getCustomerProfile', () => {
    it('handle success response', async () => {
        profileService.customerProfile.mockResolvedValue(successResponse);
        await profileController.getCustomerProfile(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        profileService.customerProfile.mockResolvedValue(badRequestResponse);
        await profileController.getCustomerProfile(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });
});


describe('unit testing for profileController/getUserActivityCount', () => {
    it('handle success response', async () => {
        profileService.getUserActivityCount.mockResolvedValue(successResponse);
        await profileController.getUserActivityCount(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        profileService.getUserActivityCount.mockResolvedValue(badRequestResponse);
        await profileController.getUserActivityCount(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });
});


describe('unit testing for profileController/fetchLinkedSocialAccounts', () => {
    it('handle success response', async () => {
        profileService.fetchLinkedSocialAccounts.mockResolvedValue(successResponse);
        await profileController.fetchLinkedSocialAccounts(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        profileService.fetchLinkedSocialAccounts.mockResolvedValue(badRequestResponse);
        await profileController.fetchLinkedSocialAccounts(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });
});