import path from "path";
import { LocalStorage } from "node-localstorage";

// import the dependency
const container = require('~/dependency'),
    organizerEventController = container.resolve("organizerEventController"),
    organizerEventService = container.resolve("organizerEventService"),
    responseHandler = container.resolve("responseHandler");

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

jest.mock('../../../../../modules/v1/event/services/organizerEventService');
jest.mock('../../../../../middlewares/responseHandler');

// Common test data
const req = { body: {}, headers: {} };
const res = {};

// unit test cases for createEvent controller function. 
describe('unit testing for organizerEventsController/createEvent', () => {

    it('handle success response', async () => {
        // Mock the createEvent sevice function for success response.
        await organizerEventService.createEvent.mockResolvedValue(successResponse);
        await organizerEventController.createEvent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the createEvent sevice function for bad error response.
        await organizerEventService.createEvent.mockResolvedValue(badRequestResponse);
        await organizerEventController.createEvent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the createEvent sevice function for internal server error response.
        await organizerEventService.createEvent.mockResolvedValue(internalServerError);
        await organizerEventController.createEvent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


// unit test cases for organizerEventList controller function. 
describe('unit testing for organizerEventsController/organizerEventList', () => {

    it('handle success response', async () => {
        // Mock the organizerEventListService service function success response.
        await organizerEventService.organizerEventListService.mockResolvedValue(successResponse);
        await organizerEventController.organizerEventList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle internal server error', async () => {
        // Mock the organizerEventListService service function internal server error response.
        await organizerEventService.organizerEventListService.mockResolvedValue(internalServerError);
        await organizerEventController.organizerEventList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


// unit test cases for editEventDetails controller function . 
describe('unit testing for organizerEventsController/editEventDetails', () => {

    it('handle success response', async () => {
        // Mock the editEventDetails service function success response.
        await organizerEventService.editEventDetails.mockResolvedValue(successResponse);
        await organizerEventController.editEventDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the bad service function error response.
        await organizerEventService.editEventDetails.mockResolvedValue(badRequestResponse);
        await organizerEventController.editEventDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the internal service function server error response.
        await organizerEventService.editEventDetails.mockResolvedValue(internalServerError);
        await organizerEventController.editEventDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


// unit test cases for promoteEvent controller function . 
describe('unit testing for organizerEventsController/promoteEvent', () => {

    it('handle successful response', async () => {
        // Mock the promoteEvent service function success response.
        await organizerEventService.promoteEvent.mockResolvedValue(successResponse);
        await organizerEventController.promoteEvent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the promoteEvent service function bad error response.
        await organizerEventService.promoteEvent.mockResolvedValue(badRequestResponse);
        await organizerEventController.promoteEvent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the promoteEvent service function internal server error response.
        await organizerEventService.promoteEvent.mockResolvedValue(internalServerError);
        await organizerEventController.promoteEvent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


// unit test cases for deleteEvent controller function . 
describe('unit testing for organizerEventsController/deleteEvent', () => {

    it('handle successful response', async () => {
        // Mock the deleteEvent service function success response.
        await organizerEventService.deleteEvent.mockResolvedValue(successResponse);
        await organizerEventController.deleteEvent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the deleteEvent service function bad error response.
        await organizerEventService.deleteEvent.mockResolvedValue(badRequestResponse);
        await organizerEventController.deleteEvent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the deleteEvent service function internal server error response.
        await organizerEventService.deleteEvent.mockResolvedValue(internalServerError);
        await organizerEventController.deleteEvent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


// unit test cases for organizerEventDetails controller function . 
describe('unit testing for organizerEventsController/organizerEventDetails', () => {

    it('handle successful response', async () => {
        // Mock the organizerEventDetails service function success response.
        await organizerEventService.organizerEventDetails.mockResolvedValue(successResponse);
        await organizerEventController.organizerEventDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the organizerEventDetails service function bad error response.
        await organizerEventService.organizerEventDetails.mockResolvedValue(badRequestResponse);
        await organizerEventController.organizerEventDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the organizerEventDetails service function internal server error response.
        await organizerEventService.organizerEventDetails.mockResolvedValue(internalServerError);
        await organizerEventController.organizerEventDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


// unit test cases for createDuplicateEvent controller function . 
describe('unit testing for organizerEventsController/createDuplicateEvent', () => {

    it('handle successful response', async () => {
        // Mock the organizerEventService success response.
        await organizerEventService.createDuplicateEvent.mockResolvedValue(successResponse);
        await organizerEventController.createDuplicateEvent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the organizerEventService bad error response.
        await organizerEventService.createDuplicateEvent.mockResolvedValue(badRequestResponse);
        await organizerEventController.createDuplicateEvent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the organizerEventService internal server error response.
        await organizerEventService.createDuplicateEvent.mockResolvedValue(internalServerError);
        await organizerEventController.createDuplicateEvent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


// unit test cases for editTicketDetails controller function . 
describe('unit testing for organizerEventsController/editTicketDetails', () => {

    it('handle successful response', async () => {
        // Mock the editTicketDetails service function for success response.
        await organizerEventService.editTicketDetails.mockResolvedValue(successResponse);
        await organizerEventController.editTicketDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the editTicketDetails service function for bad error response.
        await organizerEventService.editTicketDetails.mockResolvedValue(badRequestResponse);
        await organizerEventController.editTicketDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the editTicketDetails service function for internal server error response.
        await organizerEventService.editTicketDetails.mockResolvedValue(internalServerError);
        await organizerEventController.editTicketDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


// unit test cases for changeTicketStatus controller function . 
describe('unit testing for organizerEventsController/changeTicketStatus', () => {

    it('handle successful response', async () => {
        // Mock the changeTicketStatus service function for success response.
        await organizerEventService.changeTicketStatus.mockResolvedValue(successResponse);
        await organizerEventController.changeTicketStatus(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the changeTicketStatus service function for bad error response.
        await organizerEventService.changeTicketStatus.mockResolvedValue(badRequestResponse);
        await organizerEventController.changeTicketStatus(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the changeTicketStatus service function for internal server error response.
        await organizerEventService.changeTicketStatus.mockResolvedValue(internalServerError);
        await organizerEventController.changeTicketStatus(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


// unit test cases for deleteTicket controller function . 
describe('unit testing for organizerEventsController/deleteTicket', () => {

    it('handle successful response', async () => {
        // Mock the deleteTicket service function success response.
        await organizerEventService.deleteTicket.mockResolvedValue(successResponse);
        await organizerEventController.deleteTicket(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the deleteTicket service function bad error response.
        await organizerEventService.deleteTicket.mockResolvedValue(badRequestResponse);
        await organizerEventController.deleteTicket(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the deleteTicket service function internal server error response.
        await organizerEventService.deleteTicket.mockResolvedValue(internalServerError);
        await organizerEventController.deleteTicket(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});



// unit test cases for getEventDashboardDetails controller function . 
describe('unit testing for organizerEventsController/getEventDashboardDetails', () => {
    it('handle successful response', async () => {
        // Mock the getEventDashboardDetails service function success response.
        await organizerEventService.getEventDashboardDetails.mockResolvedValue(successResponse);
        await organizerEventController.getEventDashboardDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the getEventDashboardDetails service function bad error response.
        await organizerEventService.getEventDashboardDetails.mockResolvedValue(badRequestResponse);
        await organizerEventController.getEventDashboardDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the getEventDashboardDetails service function internal server error response.
        await organizerEventService.getEventDashboardDetails.mockResolvedValue(internalServerError);
        await organizerEventController.getEventDashboardDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


// unit test cases for fetchEventsTicketList controller function.
describe('unit testing for organizerEventsController/fetchEventsTicketList', () => {
    it('handle successful response', async () => {
        await organizerEventService.fetchEventsTicketList.mockResolvedValue(successResponse);
        await organizerEventController.fetchEventsTicketList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await organizerEventService.fetchEventsTicketList.mockResolvedValue(badRequestResponse);
        await organizerEventController.fetchEventsTicketList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle bad request response', async () => {
        await organizerEventService.fetchEventsTicketList.mockResolvedValue(internalServerError);
        await organizerEventController.fetchEventsTicketList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});
