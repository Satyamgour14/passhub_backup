import path from "path";
import { LocalStorage } from "node-localstorage";

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse;

// import the dependency
const container = require('~/dependency'),
    settingsService = container.resolve("settingsService"),
    settingsModel = container.resolve("settingsModel"),
    commonHelpers = container.resolve("commonHelpers"),
    passwordHash = container.resolve("passwordHash");

// Mock dependencies
jest.mock('../../../../../modules/v1/settings/models/settingsModel');
jest.mock('../../../../../helpers/commonHelpers');
jest.mock('../../../../../utils/logger');
jest.mock('../../../../../utils/passwordHash');

// Created settingsService function for support.
describe('unit testing for settingsService/support', () => {
    // prepare requestData
    const reqBody = { 'title': 'test-title', 'description': "test-description" }
    const userData = { 'user_id': 1 };

    it('handle send query to support success response', async () => {
        await settingsModel.saveSupport.mockResolvedValue(4);
        // Mocking commonHelpers.prepareResponse to get success response code
        await commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        const result = await settingsService.support(reqBody, userData);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
    });

    it('handle response for bad request when invalid title length', async () => {
        const reqBody = { 'title': 't', 'description': "test-description" }
        await settingsModel.saveSupport.mockResolvedValue(4);
        // prepare bad response
        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 213;

        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await settingsService.support(reqBody, userData);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(213);
    });

    it('handle internal server error response', async () => {
        await settingsModel.saveSupport.mockRejectedValue(new Error('Internal Server Error'));
        // Mocking commonHelpers.prepareResponse to get internal server error response code
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await settingsService.support(reqBody, userData);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});


// Created settingsService function for suggestion improvement
describe('unit testing for settingsService/support/suggestImprovement', () => {
    // prepare requestData
    const reqBody = { 'description': "test-description" }
    const userData = { 'user_id': 1 };


    it('handle send query to suggestion improvement success response', async () => {
        // Mocking settingsModel.saveSuggestions to resolve successfully with a value (e.g., an ID of 4)
        const id = 3;
        await settingsModel.saveSuggestions.mockResolvedValue(id);
        // Mocking commonHelpers.prepareResponse to return a success response object
        await commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        // Calling the suggestImprovement function with reqBody and userData
        const result = await settingsService.suggestImprovement(reqBody, userData);
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(200);
    });



    it('handle internal server error response', async () => {
        // Mocking settingsModel.saveSuggestions to reject with an error
        await settingsModel.saveSuggestions.mockRejectedValue(new Error('Internal Server Error'));
        // Mocking commonHelpers.prepareResponse to get internal server error response code
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await settingsService.suggestImprovement(reqBody, userData);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });

});


// Created settingsService function for setting/changePassword
describe('unit testing for settingsService/setting/changePassword', () => {
    // prepare requestData
    const reqBody = { 'old_password': "Test@123", 'new_password': 'Pass@123' }
    const userData = { 'user_id': 1 };

    it('handle old password does not matched', async () => {
        await settingsModel.getPassword.mockResolvedValue({
            password: 'dhkasjhfasdfasdfh'
        });

        await passwordHash.compareSync.mockResolvedValue(false);
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 115;
        // Mocking commonHelpers.prepareResponse to get response code
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await settingsService.changePassword(reqBody, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(115);
    });

    it('handle password updation failed', async () => {

        await settingsModel.getPassword.mockResolvedValue({
            password: 'dhkasjhfasdfasdfh'
        });

        passwordHash.cryptPassword.mockResolvedValue("$2a$10$9khcexrhc9fK3iq.UXRu1.NCSxuU6aQK9CDdbHD/Q0So9ccIzH/7i");
        settingsModel.setPassword.mockResolvedValue(false);
        // prepare bad request response
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 150;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        // call actual function
        const result = await settingsService.changePassword(reqBody, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(150);
    });

    it('handle password update successfully', async () => {

        await settingsModel.getPassword.mockResolvedValue({
            password: 'dhkasjhfasdfasdfh'
        });
        passwordHash.cryptPassword.mockResolvedValue("$2a$10$9khcexrhc9fK3iq.UXRu1.NCSxuU6aQK9CDdbHD/Q0So9ccIzH/7i");
        let setPasswordRes = { "code": 200, "data": {} }
        settingsModel.setPassword.mockResolvedValue(setPasswordRes);
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        // call actual function
        const result = await settingsService.changePassword(reqBody, userData);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle internal server error response', async () => {
        await settingsModel.getPassword.mockResolvedValue({
            password: 'dhkasjhfasdfasdfh'
        });
        await settingsModel.setPassword.mockRejectedValue(new Error('Internal Server Error'));
        // Mocking commonHelpers.prepareResponse to get internal server error response code
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await settingsService.changePassword(reqBody, userData);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});


// Created settingsService function for setting/changeNotificationStatus
describe('unit testing for settingsService/setting/changeNotificationStatus', () => {
    const requestBody = { "notification_status": 1 },
        userData = { 'user_id': 1 };

    it('Handle response if change password failed', async () => {
        await settingsModel.setNotificationStatus.mockResolvedValue(false);
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await settingsService.changeNotificationStatus(requestBody, userData);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });

    it('Handle response if password changed successfully', async () => {
        await settingsModel.setNotificationStatus.mockResolvedValue(true);
        await commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        const result = await settingsService.changeNotificationStatus(requestBody, userData);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
    });

    it('Handle response if get internal server error', async () => {
        await settingsModel.setNotificationStatus.mockRejectedValue(new Error('Internal Server Error'));
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await settingsService.changeNotificationStatus(requestBody, userData);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});


// Created settingsService function for setting/getCurrencyList
describe('unit testing for settingsService/setting/getCurrencyList', () => {
    it('handle succes response', async () => {
        const currencyList = await settingsModel.getCurrencyList.mockResolvedValue([
            { "id": "1", "currency_code": "USD", "currency_symbol": "$" },
            { "id": "2", "currency_code": "ETB", "currency_symbol": "ብር" }
        ]);

        let successResponseObj = { ...successResponse };
        successResponseObj.response = await currencyList();
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);
        // call actual function
        const result = await settingsService.getCurrencyList();
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle internal server error', async () => {
        await settingsModel.getCurrencyList.mockRejectedValue(new Error('Internal Server Error'));
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await settingsService.getCurrencyList();
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});


// Created settingsService function for setting/changeLanguage
describe('unit testing for settingsService/setting/changeLanguage', () => {
    const requestBody = { 'language': 'en' }, userData = { 'user_id': 1 };

    it('when change language failed', async () => {
        await settingsModel.changeLanguage.mockResolvedValue(false);
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await settingsService.changeLanguage(requestBody, userData);
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });

    it('when language changed successfully', async () => {
        await settingsModel.changeLanguage.mockResolvedValue(true);
        await commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        const result = await settingsService.changeLanguage(requestBody, userData);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle internal server error', async () => {
        await settingsModel.changeLanguage.mockRejectedValue(new Error('Internal Server Error'));
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await settingsService.changeLanguage(requestBody, userData);
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});


// Created settingsService function for setting/getStaticContentUrl
describe('unit testing for settingsService/setting/getStaticContentUrl', () => {
    it('when provide invalid content type', async () => {
        const requestQuery = { 'contentType': 'about us', 'app_type': 'customer', 'language': 'en' };
        let badRequestResponseObj = {...badRequestResponse};
        badRequestResponseObj.code = 235;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await settingsService.getStaticContentUrl(requestQuery);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(235);
    });
    
    const requestQuery = { 'contentType': 'about_us', 'app_type': 'customer', 'language': 'en' };
    it('when content get successfully', async () => {
        await commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        const result = await settingsService.getStaticContentUrl(requestQuery);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });
});


// Created settingsService function for setting/getAppRequiredData
describe('unit testing for settingsService/setting/getAppRequiredData', () => {
    it('handle success response', async () => {
        await commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        const result = await settingsService.getAppRequiredData();
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });
})