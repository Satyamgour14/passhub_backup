import path from "path";
import { LocalStorage } from "node-localstorage";

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    staffController = container.resolve("staffController"),
    staffService = container.resolve("staffService"),
    responseHandler = container.resolve("responseHandler");


jest.mock('../../../../../modules/v1/organizerStaff/services/staffService');
jest.mock('../../../../../middlewares/responseHandler');

// Common test data
const req = { body: {}, headers: {} };
const res = {};

// unit test cases for addStaffMember controller function. 
describe('unit testing for staffController/createStaffMember', () => {

    it('handle success response', async () => {
        // Mock the addStaffMemberService sevice function for success response.
        await staffService.createStaffMember.mockResolvedValue(successResponse);
        await staffController.createStaffMember(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        // Mock the addStaffMemberService sevice function for bad request response.
        await staffService.createStaffMember.mockResolvedValue(badRequestResponse);
        await staffController.createStaffMember(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle server error response', async () => {
        // Mock the addStaffMember sevice function for internal server error response.
        await staffService.createStaffMember.mockResolvedValue(internalServerError);
        await staffController.createStaffMember(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
})


// unit test cases for staffList controller function. 
describe('unit testing for staffController/staffList', () => {
    it('handle success response', async () => {
        // Mock the staffListService sevice function for success response.
        await staffService.getStaffList.mockResolvedValue(successResponse);
        await staffController.getStaffList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    })

    it('handle bad request response', async () => {
        // Mock the staffListService sevice function for bad request response.
        await staffService.getStaffList.mockResolvedValue(badRequestResponse);
        await staffController.getStaffList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    })

    it('handle server error response', async () => {
        // Mock the staffListService sevice function for server error response.
        await staffService.getStaffList.mockResolvedValue(internalServerError);
        await staffController.getStaffList(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    })
});



// unit test cases for deleteStaffMember controller function.
describe('unit testing for staffController/removeStaffMember', () => {
    it('handle success response', async () => {
        // Mock the deleteStaffMember sevice function for success response.
        await staffService.removeStaffMember.mockResolvedValue(successResponse);
        await staffController.removeStaffMember(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    })

    it('handle bad request response', async () => {
        // Mock the deleteStaffMember sevice function for bad request response.
        await staffService.removeStaffMember.mockResolvedValue(badRequestResponse);
        await staffController.removeStaffMember(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    })

    it('handle server error response', async () => {
        // Mock the deleteStaffMember sevice function for server error response.
        await staffService.removeStaffMember.mockResolvedValue(internalServerError);
        await staffController.removeStaffMember(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    })
});



// unit test cases for changeStaffRole controller function. 
describe('unit testing for staffController/updateStaffRole', () => {
    it('handle success response', async () => {
        // Mock the changeStaffRole sevice function for success response.
        await staffService.updateStaffRole.mockResolvedValue(successResponse);
        await staffController.updateStaffRole(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    })

    it('handle bad request response', async () => {
        // Mock the changeStaffRole sevice function for bad request response.
        await staffService.updateStaffRole.mockResolvedValue(badRequestResponse);
        await staffController.updateStaffRole(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    })

    it('handle server error response', async () => {
        // Mock the changeStaffRole sevice function for server error response.
        await staffService.updateStaffRole.mockResolvedValue(internalServerError);
        await staffController.updateStaffRole(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    })
});