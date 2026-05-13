import path from "path";
import { LocalStorage } from "node-localstorage";

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    organzerController = container.resolve("organzerController"),
    organizerService = container.resolve("organizerService"),
    responseHandler = container.resolve("responseHandler");

jest.mock('../../../../../modules/v1/organizer/services/organizerService');
jest.mock('../../../../../middlewares/responseHandler');

const req = { body: {}, user: {}, headers: {}, params: { bookingId: "lejRej" } };
const res = {};


// unit test cases for organizerDetails controller function. 
describe('unit testing for organzerController/organizerDetails', () => {

    it('handle success response', async () => {
        // Mock the organizerDetails sevice function for success response.
        await organizerService.organizerDetails.mockResolvedValue(successResponse);
        await organzerController.organizerDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the organizerDetails sevice function for bad request response.
        await organizerService.organizerDetails.mockResolvedValue(badRequestResponse);
        await organzerController.organizerDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the organizerDetails sevice function for internal server error response.
        await organizerService.organizerDetails.mockResolvedValue(internalServerError);
        await organzerController.organizerDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });

});