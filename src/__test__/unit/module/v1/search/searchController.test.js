import path from "path";
import { LocalStorage } from "node-localstorage";
var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    searchController = container.resolve("searchController"),
    searchService = container.resolve("searchService"),
    responseHandler = container.resolve("responseHandler");

jest.mock('../../../../../modules/v1/search/services/searchService');
jest.mock('../../../../../middlewares/responseHandler');
jest.mock('../../../../../middlewares/errorHandler');

// Common test data
const req = { body: {}, headers: {} };
const res = {};

// Created controllers function for search organizers. 
describe('unit testing for searchController/searchOrganizer', () => {

    it('handle a successful search organizers response', async () => {
        // Mock the search organizers success response.
        await searchService.searchOrganizer.mockResolvedValue(successResponse);

        await searchController.searchOrganizer(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle internal server error', async () => {
        // Mock the search organizers internal server error response.
        await searchService.searchOrganizer.mockResolvedValue(internalServerError);

        await searchController.searchOrganizer(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);

    });
});


// Created controllers function for search events. 
describe('unit testing for searchController/searchEvents', () => {

    it('handle a successful search events response', async () => {
        // Mock the search events success response.
        await searchService.searchEvents.mockResolvedValue(successResponse);

        await searchController.searchEvents(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the search events bad error response.
        await searchService.searchEvents.mockResolvedValue(badRequestResponse);

        await searchController.searchEvents(req, res);


        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the search events internal server error response.
        await searchService.searchEvents.mockResolvedValue(internalServerError);

        await searchController.searchEvents(req, res);

        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);

    });
});