import path from "path";
import { LocalStorage } from "node-localstorage";
var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    adminCustomerController = container.resolve("adminCustomerController"),
    adminCustomerService = container.resolve("adminCustomerService"),
    responseHandler = container.resolve("responseHandler");

// Import and mock dependencies
jest.mock('../../../../../../modules/v1/admin/services/adminCustomerService');
jest.mock('../../../../../../middlewares/responseHandler');

// Common test data
const req = { body: {}, headers: {} };
const res = {};

// Create controller for admin customer List Record.
describe('unit testing for adminCustomerController/getCustomers', () => {

    it('handle a admin customer list success response', async () => {
        await adminCustomerService.getCustomers.mockResolvedValue(successResponse);
        await adminCustomerController.getCustomers(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('should handle internal server error', async () => {
        await adminCustomerService.getCustomers.mockResolvedValue(internalServerError);
        await adminCustomerController.getCustomers(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for admin customer details.
describe('unit testing for adminCustomerController/customerDetails', () => {

    it('handle a admin customer details success response', async () => {
        await adminCustomerService.customerDetails.mockResolvedValue(successResponse);
        await adminCustomerController.customerDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await adminCustomerService.customerDetails.mockResolvedValue(badRequestResponse);
        await adminCustomerController.customerDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminCustomerService.customerDetails.mockResolvedValue(internalServerError);
        await adminCustomerController.customerDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for admin customer events list.
describe('unit testing for adminCustomerController/getCustomerPurchasedEvents', () => {

    it('handle a admin customer events success response', async () => {
        await adminCustomerService.getCustomerPurchasedEvents.mockResolvedValue(successResponse);
        await adminCustomerController.getCustomerPurchasedEvents(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await adminCustomerService.getCustomerPurchasedEvents.mockResolvedValue(badRequestResponse);
        await adminCustomerController.getCustomerPurchasedEvents(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminCustomerService.getCustomerPurchasedEvents.mockResolvedValue(internalServerError);
        await adminCustomerController.getCustomerPurchasedEvents(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for admin customer favourite list.
describe('unit testing for adminCustomerController/getCustomersFavourites', () => {

    it('handle a admin customer favourites success response', async () => {
        await adminCustomerService.getCustomersFavourites.mockResolvedValue(successResponse);
        await adminCustomerController.getCustomersFavourites(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await adminCustomerService.getCustomersFavourites.mockResolvedValue(badRequestResponse);
        await adminCustomerController.getCustomersFavourites(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminCustomerService.getCustomersFavourites.mockResolvedValue(internalServerError);
        await adminCustomerController.getCustomersFavourites(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for admin change customer active status.
describe('unit testing for adminCustomerController/changeCustomerStatus', () => {

    it('handle a admin change customer status success response', async () => {
        await adminCustomerService.changeCustomerStatus.mockResolvedValue(successResponse);
        await adminCustomerController.changeCustomerStatus(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await adminCustomerService.changeCustomerStatus.mockResolvedValue(badRequestResponse);
        await adminCustomerController.changeCustomerStatus(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminCustomerService.changeCustomerStatus.mockResolvedValue(internalServerError);
        await adminCustomerController.changeCustomerStatus(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});