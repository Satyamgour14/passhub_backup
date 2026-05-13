import path from "path";
import { LocalStorage } from "node-localstorage";
var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    eventController = container.resolve("eventController"),
    customerEventService = container.resolve("customerEventService"),
    responseHandler = container.resolve("responseHandler");

jest.mock('../../../../../modules/v1/event/services/customerEventService');
jest.mock('../../../../../middlewares/responseHandler');
jest.mock('../../../../../middlewares/errorHandler');

// Common test data
const req = { body: {}, headers: {} };
const res = {};

// Created controllers function for customer event details. 
describe('unit testing for customerEventsController/customerEventDetails', () => {

    it('handle a successful customer event details response', async () => {
        // Mock the customerEventServices customer events details success response.
        await customerEventService.customerEventDetails.mockResolvedValue(successResponse);

        await eventController.customerEventDetails(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the customerEventServices customer events details bad error response.
        await customerEventService.customerEventDetails.mockResolvedValue(badRequestResponse);

        await eventController.customerEventDetails(req, res);


        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the customerEventServices customer events details internal server error response.
        await customerEventService.customerEventDetails.mockResolvedValue(internalServerError);

        await eventController.customerEventDetails(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);

    });
});

// Created controllers function for event tickets. 
describe('unit testing for customerEventsController/eventsTickets', () => {

    it('handle a successful event tickets response', async () => {
        // Mock the customerEventServices event tickets success response.
        await customerEventService.fetchEventsTickets.mockResolvedValue(successResponse);

        await eventController.eventsTickets(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse)
    });

    it('handle bad request response', async () => {
        // Mock the customerEventServices event tickets bad error response.
        await customerEventService.fetchEventsTickets.mockResolvedValue(badRequestResponse)

        await eventController.eventsTickets(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse)
    })

    it('handle internal server error response', async () => {
        // Mock the customerEventServices event tickets internal server error response.
        await customerEventService.fetchEventsTickets.mockResolvedValue(internalServerError)

        await eventController.eventsTickets(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    })
})

describe('unit testing for customerEventsController/home', () => {

    it('handle a successful home events response', async () => {
        // Mock the customerEventServices home events success response.
        await customerEventService.fetchHomeData.mockResolvedValue(successResponse);

        await eventController.home(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    })

    it('handle internal server error', async () => {
        // Mock the customerEventServices home events internal server error response.
        await customerEventService.fetchHomeData.mockResolvedValue(internalServerError);

        await eventController.home(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);

    });
})



describe('unit testing for customerEventsController/eventFeedbacks', () => {

    it('handle a successful response', async () => {
        // Mock the customerEventServices to get success response.
        await customerEventService.eventFeedbacks.mockResolvedValue(successResponse);

        await eventController.eventFeedbacks(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the customerEventService.eventFeedbacks to get bad request response.
        await customerEventService.eventFeedbacks.mockResolvedValue(successResponse);

        await eventController.eventFeedbacks(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the customerEventService.eventFeedbacks to get internal server error response.
        await customerEventService.eventFeedbacks.mockResolvedValue(internalServerError);

        await eventController.eventFeedbacks(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);

    });
})