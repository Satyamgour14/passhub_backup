import { StatusCodes } from "http-status-codes";

// import the dependency
const container = require('~/dependency'),
    customerTicketsController = container.resolve("customerTicketsController"),
    customerTicketsService = container.resolve("customerTicketsService"),
    responseHandler = container.resolve("responseHandler");

jest.mock('../../../../../modules/v1/customerTickets/services/customerTicketsService');
jest.mock('../../../../../middlewares/responseHandler');
jest.mock('../../../../../middlewares/errorHandler');

// Common test data
const req = { body: {}, headers: {} };
const res = {};

// Common success response
const successResponse = {
    status_code: StatusCodes.OK,
    code: StatusCodes.OK,
    response: {}
}

// Common bad request response
const badRequestResponse = {
    status_code: StatusCodes.BAD_REQUEST,
    code: StatusCodes.BAD_REQUEST,
    response: {}
}

// Common internal server error response
const internalServerError = {
    status_code: StatusCodes.INTERNAL_SERVER_ERROR,
    code: StatusCodes.INTERNAL_SERVER_ERROR,
    response: {}
}

// unit test cases for getCustomerTicketList controller function. 
describe('unit testing for customerTicketsController/getCustomerTicketList', () => {

    it('handle success response', async () => {
        // Mock the getCustomerTicketList service function success response.
        await customerTicketsService.getCustomerTicketList.mockResolvedValue(successResponse);
        await customerTicketsController.getCustomerTicketList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle internal server error', async () => {
        // Mock the getCustomerTicketList service function internal server error response.
        await customerTicketsService.getCustomerTicketList.mockResolvedValue(internalServerError);
        await customerTicketsController.getCustomerTicketList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });


});


// unit test cases for getCustomerTicketDetails controller function . 
describe('unit testing for customerTicketsController/getCustomerTicketDetails', () => {

    it('handle successful response', async () => {
        // Mock the getCustomerTicketDetails service function success response.
        await customerTicketsService.getCustomerTicketDetails.mockResolvedValue(successResponse);
        await customerTicketsController.getCustomerTicketDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the getCustomerTicketDetails service function bad error response.
        await customerTicketsService.getCustomerTicketDetails.mockResolvedValue(badRequestResponse);
        await customerTicketsController.getCustomerTicketDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });
    

    it('handle internal server error', async () => {
        // Mock the getCustomerTicketDetails service function internal server error response.
        await customerTicketsService.getCustomerTicketDetails.mockResolvedValue(internalServerError);
        await customerTicketsController.getCustomerTicketDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});


describe('unit testing for customerTicketsController/shareTicket', () => {
    it('handle successful response', async () => {
        // Mock the getCustomerTicketDetails service function success response.
        await customerTicketsService.shareTicket.mockResolvedValue(successResponse);
        await customerTicketsController.shareTicket(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the getCustomerTicketDetails service function bad error response.
        await customerTicketsService.shareTicket.mockResolvedValue(badRequestResponse);
        await customerTicketsController.shareTicket(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });
    

    it('handle internal server error', async () => {
        // Mock the getCustomerTicketDetails service function internal server error response.
        await customerTicketsService.shareTicket.mockResolvedValue(internalServerError);
        await customerTicketsController.shareTicket(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});