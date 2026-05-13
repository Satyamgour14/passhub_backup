import path from "path";
import { LocalStorage } from "node-localstorage";

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    customerBookingController = container.resolve("customerBookingController"),
    customerBookingService = container.resolve("customerBookingService"),
    responseHandler = container.resolve("responseHandler");


jest.mock('../../../../../modules/v1/customer_booking/services/customerBookingService');
jest.mock('../../../../../middlewares/responseHandler');

// Common test data
const req = { body: {}, user: {}, headers: {}, params: { bookingId: "lejRej" } };
const res = {};

// unit test cases for addTickets controller function. 
describe('unit testing for customerBookingController/addTickets', () => {

    it('handle success response', async () => {
        // Mock the addTickets sevice function for success response.
        await customerBookingService.addTickets.mockResolvedValue(successResponse);
        await customerBookingController.addTickets(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the addTickets sevice function for bad request response.
        await customerBookingService.addTickets.mockResolvedValue(badRequestResponse);
        await customerBookingController.addTickets(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the addTickets sevice function for internal server error response.
        await customerBookingService.addTickets.mockResolvedValue(internalServerError);
        await customerBookingController.addTickets(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });

});

// unit test cases for deletePendingTicket controller function. 
describe('unit testing for customerBookingController/deletePendingTicket', () => {

    it('handle success response', async () => {
        // Mock the deletePendingTicket sevice function for success response.
        await customerBookingService.deletePendingTicket.mockResolvedValue(successResponse);
        await customerBookingController.deletePendingTicket(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the deletePendingTicket sevice function for bad request response.
        await customerBookingService.deletePendingTicket.mockResolvedValue(badRequestResponse);
        await customerBookingController.deletePendingTicket(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the deletePendingTicket sevice function for internal server error response.
        await customerBookingService.deletePendingTicket.mockResolvedValue(internalServerError);
        await customerBookingController.deletePendingTicket(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });

});

// unit test cases for createPaymentIntent controller function. 
describe('unit testing for customerBookingController/createPaymentIntent', () => {

    it('handle success response', async () => {
        // Mock the createPaymentIntent sevice function for success response.
        await customerBookingService.initiatePayment.mockResolvedValue(successResponse);
        await customerBookingController.createPaymentIntent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the createPaymentIntent sevice function for bad request response.
        await customerBookingService.initiatePayment.mockResolvedValue(badRequestResponse);
        await customerBookingController.createPaymentIntent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the createPaymentIntent sevice function for internal server error response.
        await customerBookingService.initiatePayment.mockResolvedValue(internalServerError);
        await customerBookingController.createPaymentIntent(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });

});

// unit test cases for confirmPaymentAndBooking controller function. 
describe('unit testing for customerBookingController/confirmPaymentAndBooking', () => {

    it('handle success response', async () => {
        // Mock the confirmPaymentAndBooking sevice function for success response.
        await customerBookingService.confirmPaymentAndBooking.mockResolvedValue(successResponse);
        await customerBookingController.confirmPaymentAndBooking(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the confirmPaymentAndBooking sevice function for bad request response.
        await customerBookingService.confirmPaymentAndBooking.mockResolvedValue(badRequestResponse);
        await customerBookingController.confirmPaymentAndBooking(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the confirmPaymentAndBooking sevice function for internal server error response.
        await customerBookingService.confirmPaymentAndBooking.mockResolvedValue(internalServerError);
        await customerBookingController.confirmPaymentAndBooking(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });

});

// unit test cases for sellTickets controller function. 
describe('unit testing for customerBookingController/sellTickets', () => {

    it('handle success response', async () => {
        // Mock the sellTickets sevice function for success response.
        await customerBookingService.sellTickets.mockResolvedValue(successResponse);
        await customerBookingController.sellTickets(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the sellTickets sevice function for bad request response.
        await customerBookingService.sellTickets.mockResolvedValue(badRequestResponse);
        await customerBookingController.sellTickets(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the sellTickets sevice function for internal server error response.
        await customerBookingService.sellTickets.mockResolvedValue(internalServerError);
        await customerBookingController.sellTickets(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });

});

// unit test cases for verifyTransaction controller function. 
describe('unit testing for customerBookingController/verifyTransaction', () => {

    it('handle success response', async () => {
        // Mock the verifyTransaction sevice function for success response.
        await customerBookingService.verifyTransaction.mockResolvedValue(successResponse);
        await customerBookingController.verifyTransaction(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the verifyTransaction sevice function for bad request response.
        await customerBookingService.verifyTransaction.mockResolvedValue(badRequestResponse);
        await customerBookingController.verifyTransaction(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the verifyTransaction sevice function for internal server error response.
        await customerBookingService.verifyTransaction.mockResolvedValue(internalServerError);
        await customerBookingController.verifyTransaction(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });

});

// unit test cases for getPaymentBreakdown controller function. 
describe('unit testing for customerBookingController/getPaymentBreakdown', () => {

    it('handle success response', async () => {
        // Mock the getPaymentBreakdownService sevice function for success response.
        await customerBookingService.getPaymentBreakdownService.mockResolvedValue(successResponse);
        await customerBookingController.getPaymentBreakdown(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the getPaymentBreakdownService sevice function for bad request response.
        await customerBookingService.getPaymentBreakdownService.mockResolvedValue(badRequestResponse);
        await customerBookingController.getPaymentBreakdown(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        // Mock the getPaymentBreakdownService sevice function for internal server error response.
        await customerBookingService.getPaymentBreakdownService.mockResolvedValue(internalServerError);
        await customerBookingController.getPaymentBreakdown(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });

});

