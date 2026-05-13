import path from "path";
import { LocalStorage } from "node-localstorage";
var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    customerController = container.resolve("customerController"),
    customerService = container.resolve("customerService"),
    responseHandler = container.resolve("responseHandler");

jest.mock('../../../../../modules/v1/customer/services/customerService');
jest.mock('../../../../../middlewares/responseHandler');
jest.mock('../../../../../middlewares/errorHandler');

// Common test data
const req = { body: {}, headers: {} };
const res = {};

// Created controllers function for change favourite status. 
describe('unit testing for customerController/changeFavouriteStatus', () => {

    it('handle a successful change favourite response', async () => {
        // Mock the change favourite status success response.
        await customerService.changeFavouriteStatus.mockResolvedValue(successResponse);

        await customerController.changeFavouriteStatus(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the change favourite status bad error response.
        await customerService.changeFavouriteStatus.mockResolvedValue(badRequestResponse);

        await customerController.changeFavouriteStatus(req, res);


        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the change favourite status internal server error response.
        await customerService.changeFavouriteStatus.mockResolvedValue(internalServerError);

        await customerController.changeFavouriteStatus(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);

    });
});

// Created controllers function for events favourite list. 
describe('unit testing for customerController/eventsFavouriteList', () => {

    it('handle a successful event favourite list response', async () => {
        // Mock the events favourite list success response.
        await customerService.eventsOrganizersFavouriteList.mockResolvedValue(successResponse);

        await customerController.eventsOrganizersFavouriteList(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle internal server error', async () => {
        // Mock the events favourite list internal server error response.
        await customerService.eventsOrganizersFavouriteList.mockResolvedValue(internalServerError);

        await customerController.eventsOrganizersFavouriteList(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);

    });
});

// Created controllers function for organizers favourite list. 
describe('unit testing for customerController/organizersFavouriteList', () => {

    it('handle a successful organizer favourite list response', async () => {
        // Mock the organizer favourite list success response.
        await customerService.eventsOrganizersFavouriteList.mockResolvedValue(successResponse);

        await customerController.eventsOrganizersFavouriteList(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle internal server error', async () => {
        // Mock the organizer favourite list internal server error response.
        await customerService.eventsOrganizersFavouriteList.mockResolvedValue(internalServerError);

        await customerController.eventsOrganizersFavouriteList(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);

    });
});