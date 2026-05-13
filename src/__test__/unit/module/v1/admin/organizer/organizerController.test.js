import path from "path";
import { LocalStorage } from "node-localstorage";
var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    adminOrganizerController = container.resolve("adminOrganizerController"),
    adminOrganizerService = container.resolve("adminOrganizerService"),
    responseHandler = container.resolve("responseHandler");

// Import and mock dependencies
jest.mock('../../../../../../modules/v1/admin/services/adminOrganizerService');
jest.mock('../../../../../../middlewares/responseHandler');

// Common test data
const req = { body: {}, headers: {} };
const res = {};

// Create controller for admin event List Record.
describe('unit testing for adminOrganizerController/getOrganizers', () => {

    it('handle a admin event list success response', async () => {
        await adminOrganizerService.getOrganizers.mockResolvedValue(successResponse);
        await adminOrganizerController.getOrganizers(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('should handle internal server error', async () => {
        await adminOrganizerService.getOrganizers.mockResolvedValue(internalServerError);
        await adminOrganizerController.getOrganizers(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for admin organizer details.
describe('unit testing for adminOrganizerController/organizerDetails', () => {

    it('handle a admin organizer details success response', async () => {
        await adminOrganizerService.organizerDetails.mockResolvedValue(successResponse);
        await adminOrganizerController.organizerDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await adminOrganizerService.organizerDetails.mockResolvedValue(badRequestResponse);
        await adminOrganizerController.organizerDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminOrganizerService.organizerDetails.mockResolvedValue(internalServerError);
        await adminOrganizerController.organizerDetails(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for admin organizer favourite list.
describe('unit testing for adminOrganizerController/getUsersFavoritingOrganization', () => {

    it('handle a admin organizer favourite list success response', async () => {
        await adminOrganizerService.getUsersFavoritingOrganization.mockResolvedValue(successResponse);
        await adminOrganizerController.getUsersFavoritingOrganization(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await adminOrganizerService.getUsersFavoritingOrganization.mockResolvedValue(badRequestResponse);
        await adminOrganizerController.getUsersFavoritingOrganization(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminOrganizerService.getUsersFavoritingOrganization.mockResolvedValue(internalServerError);
        await adminOrganizerController.getUsersFavoritingOrganization(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for admin organizer transactions list.
describe('unit testing for adminOrganizerController/getOrganizerTransactions', () => {

    it('handle a admin organizer transactions list success response', async () => {
        await adminOrganizerService.getOrganizerTransactions.mockResolvedValue(successResponse);
        await adminOrganizerController.getOrganizerTransactions(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await adminOrganizerService.getOrganizerTransactions.mockResolvedValue(badRequestResponse);
        await adminOrganizerController.getOrganizerTransactions(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminOrganizerService.getOrganizerTransactions.mockResolvedValue(internalServerError);
        await adminOrganizerController.getOrganizerTransactions(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for admin organizer staff list.
describe('unit testing for adminOrganizerController/getOrganizationsStaff', () => {

    it('handle a admin organizer staff list success response', async () => {
        await adminOrganizerService.getOrganizationsStaff.mockResolvedValue(successResponse);
        await adminOrganizerController.getOrganizationsStaff(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await adminOrganizerService.getOrganizationsStaff.mockResolvedValue(badRequestResponse);
        await adminOrganizerController.getOrganizationsStaff(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminOrganizerService.getOrganizationsStaff.mockResolvedValue(internalServerError);
        await adminOrganizerController.getOrganizationsStaff(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for admin change organizer status.
describe('unit testing for adminOrganizerController/changeOrganizerStatus', () => {

    it('handle a admin change organizer status success response', async () => {
        await adminOrganizerService.changeOrganizerStatus.mockResolvedValue(successResponse);
        await adminOrganizerController.changeOrganizerStatus(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await adminOrganizerService.changeOrganizerStatus.mockResolvedValue(badRequestResponse);
        await adminOrganizerController.changeOrganizerStatus(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('should handle internal server error', async () => {
        await adminOrganizerService.changeOrganizerStatus.mockResolvedValue(internalServerError);
        await adminOrganizerController.changeOrganizerStatus(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});