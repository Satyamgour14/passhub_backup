import path from "path";
import { LocalStorage } from "node-localstorage";


var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;


// import the dependency
const container = require('~/dependency'),
    notificationController = container.resolve("notificationController"),
    notificationService = container.resolve("notificationService"),
    responseHandler = container.resolve("responseHandler");

jest.mock('../../../../../modules/v1/notification/services/notificationService');
jest.mock('../../../../../middlewares/responseHandler');
jest.mock('../../../../../middlewares/errorHandler');

// Common test data
const req = { body: {}, headers: {} };
const res = {};


// unit test cases for fetchNotificationList controller function. 
describe('unit testing for notificationController/fetchNotificationList', () => {
    it('handle successful response', async () => {
        // Mock the fetchNotificationList service function success response.
        await notificationService.fetchNotificationList.mockResolvedValue(successResponse);
        await notificationController.fetchNotificationList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the fetchNotificationList service function bad error response.
        await notificationService.fetchNotificationList.mockResolvedValue(badRequestResponse);
        await notificationController.fetchNotificationList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });


    it('handle internal server error', async () => {
        // Mock the fetchNotificationList service function internal server error response.
        await notificationService.fetchNotificationList.mockResolvedValue(internalServerError);
        await notificationController.fetchNotificationList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});



// unit test cases for updateNotificationReadStatus controller function. 
describe('unit testing for notificationController/updateNotificationReadStatus', () => {
    it('handle successful response', async () => {
        // Mock the updateNotificationReadStatus service function success response.
        await notificationService.updateNotificationReadStatus.mockResolvedValue(successResponse);
        await notificationController.updateNotificationReadStatus(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the updateNotificationReadStatus service function bad error response.
        await notificationService.updateNotificationReadStatus.mockResolvedValue(badRequestResponse);
        await notificationController.updateNotificationReadStatus(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the updateNotificationReadStatus service function internal server error response.
        await notificationService.updateNotificationReadStatus.mockResolvedValue(internalServerError);
        await notificationController.updateNotificationReadStatus(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});