import path from "path";
import { LocalStorage } from "node-localstorage";
var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    adminEventController = container.resolve("adminEventController"),
    adminEventService = container.resolve("adminEventService"),
    responseHandler = container.resolve("responseHandler");

// Import and mock dependencies
jest.mock('../../../../../../modules/v1/admin/services/adminEventService');
jest.mock('../../../../../../middlewares/responseHandler');

// Common test data
const req = { body: {}, headers: {} };
const res = {};

// Create controller for admin event List Record.
describe('unit testing for adminEventController/getEvents', () => {

    it('handle a admin event list success response', async () => {
        await adminEventService.getEvents.mockResolvedValue(successResponse);
        await adminEventController.getEvents(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('should handle internal server error', async () => {
        await adminEventService.getEvents.mockResolvedValue(internalServerError);
        await adminEventController.getEvents(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for admin event details.
describe('unit testing for adminEventController/eventDetails', () => {

    it('handle a admin event details success response', async () => {
        await adminEventService.eventDetails.mockResolvedValue(successResponse);
        await adminEventController.eventDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await adminEventService.eventDetails.mockResolvedValue(badRequestResponse);
        await adminEventController.eventDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminEventService.eventDetails.mockResolvedValue(internalServerError);
        await adminEventController.eventDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for admin event delete.
describe('unit testing for adminEventController/deleteEvent', () => {

    it('handle a admin event delete success response', async () => {
        await adminEventService.deleteEvent.mockResolvedValue(successResponse);
        await adminEventController.deleteEvent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await adminEventService.deleteEvent.mockResolvedValue(badRequestResponse);
        await adminEventController.deleteEvent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminEventService.deleteEvent.mockResolvedValue(internalServerError);
        await adminEventController.deleteEvent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for admin event releaseEventFund.
describe('unit testing for adminEventController/releaseEventFund', () => {

    it('handle a admin event fund released success response', async () => {
        await adminEventService.releaseEventFund.mockResolvedValue(successResponse);
        await adminEventController.releaseEventFund(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await adminEventService.releaseEventFund.mockResolvedValue(badRequestResponse);
        await adminEventController.releaseEventFund(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminEventService.releaseEventFund.mockResolvedValue(internalServerError);
        await adminEventController.releaseEventFund(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});