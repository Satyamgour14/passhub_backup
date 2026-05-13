import path from "path";
import { LocalStorage } from "node-localstorage";

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    settingsController = container.resolve("settingsController"),
    settingsService = container.resolve("settingsService"),
    responseHandler = container.resolve("responseHandler");

jest.mock('../../../../../modules/v1/settings/services/settingsService');
jest.mock('../../../../../middlewares/responseHandler');
jest.mock('../../../../../middlewares/errorHandler');

// Common test data
const req = { body: {}, headers: {} };
const res = {};


// unit test cases for settings controller function . 


describe('unit testing for settingsController/support', () => {


    it('handle successful response', async () => {
        // Mock the settingsController support function success response.
        await settingsService.support.mockResolvedValue(successResponse);
        await settingsController.support(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the settingsController support function bad error response.
        await settingsService.support.mockResolvedValue(badRequestResponse);
        await settingsController.support(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });


    it('handle internal server error', async () => {
        // Mock the settingsController support function internal server error response.
        await settingsService.support.mockResolvedValue(internalServerError);
        await settingsController.support(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
    
});


describe('unit testing for settingsController/support/suggestImprovement', () => {

    it('handle successful response', async () => {
        // Mock the settingsController suggestImprovement function success response.
        await settingsService.suggestImprovement.mockResolvedValue(successResponse);
        await settingsController.suggestImprovement(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the settingsController suggestImprovement function bad error response.
        await settingsService.suggestImprovement.mockResolvedValue(badRequestResponse);
        await settingsController.suggestImprovement(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the settingsController suggestImprovement function internal server error response.
        await settingsService.suggestImprovement.mockResolvedValue(internalServerError);
        await settingsController.suggestImprovement(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
    
});


describe('unit testing for settingsController/setting/changePassword', () => {

    it('handle successful response', async () => {
        // Mock the settingsController changePassword function success response.
        await settingsService.changePassword.mockResolvedValue(successResponse);
        await settingsController.changePassword(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the settingsController changePasswordfunction bad error response.
        await settingsService.changePassword.mockResolvedValue(badRequestResponse);
        await settingsController.changePassword(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the settingsController changePassword function internal server error response.
        await settingsService.changePassword.mockResolvedValue(internalServerError);
        await settingsController.changePassword(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
    
    
});


describe('unit test cases for settingsController/changeNotificationStatus', () => {
    it('handle successful response', async () => {
        // Mock the settingsController change notification status function success response.
        await settingsService.changeNotificationStatus.mockResolvedValue(successResponse);
        await settingsController.changeNotificationStatus(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the settingsController change notification status function bad error response.
        await settingsService.changeNotificationStatus.mockResolvedValue(badRequestResponse);
        await settingsController.changeNotificationStatus(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the settingsController change notification status function internal server error response.
        await settingsService.changeNotificationStatus.mockResolvedValue(internalServerError);
        await settingsController.changeNotificationStatus(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


describe('unit test cases for settingsController/constantsData', () => {
    it('handle successful response', async () => {
        // Mock the settingsController get app required data function success response.
        await settingsService.getAppRequiredData.mockResolvedValue(successResponse);
        await settingsController.constantsData(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the settingsController get app required data function bad error response.
        await settingsService.getAppRequiredData.mockResolvedValue(badRequestResponse);
        await settingsController.constantsData(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the settingsController get app required data function internal server error response.
        await settingsService.getAppRequiredData.mockResolvedValue(internalServerError);
        await settingsController.constantsData(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


describe('unit test cases for settingsController/getCurrencyList', () => {
    it('handle successful response', async () => {
        // Mock the settingsController get currency list function success response.
        await settingsService.getCurrencyList.mockResolvedValue(successResponse);
        await settingsController.getCurrencyList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the settingsController get currency list function bad error response.
        await settingsService.getCurrencyList.mockResolvedValue(badRequestResponse);
        await settingsController.getCurrencyList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the settingsController get currency list function internal server error response.
        await settingsService.getCurrencyList.mockResolvedValue(internalServerError);
        await settingsController.getCurrencyList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


describe('unit test cases for settingsController/changeLanguage', () => {
    it('handle successful response', async () => {
        // Mock the settingsController change language function success response.
        await settingsService.changeLanguage.mockResolvedValue(successResponse);
        await settingsController.changeLanguage(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the settingsController change language function bad error response.
        await settingsService.changeLanguage.mockResolvedValue(badRequestResponse);
        await settingsController.changeLanguage(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the settingsController change language function internal server error response.
        await settingsService.changeLanguage.mockResolvedValue(internalServerError);
        await settingsController.changeLanguage(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


describe('unit test cases for settingsController/getStaticContentUrl', () => {
    it('handle successful response', async () => {
        // Mock the settingsController get static content URL function success response.
        await settingsService.getStaticContentUrl.mockResolvedValue(successResponse);
        await settingsController.getStaticContentUrl(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the settingsController get static content URL function bad error response.
        await settingsService.getStaticContentUrl.mockResolvedValue(badRequestResponse);
        await settingsController.getStaticContentUrl(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the settingsController get static content URL function internal server error response.
        await settingsService.getStaticContentUrl.mockResolvedValue(internalServerError);
        await settingsController.getStaticContentUrl(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});