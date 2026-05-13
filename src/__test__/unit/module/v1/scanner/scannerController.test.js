import path from "path";
import { LocalStorage } from "node-localstorage";
let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    scannerController = container.resolve("scannerController"),
    scannerService = container.resolve("scannerService"),
    responseHandler = container.resolve("responseHandler");

jest.mock('../../../../../modules/v1/scanner/services/scannerService');
jest.mock('../../../../../middlewares/responseHandler');
jest.mock('../../../../../middlewares/errorHandler');

// Common test data
const req = { body: {}, headers: {} };
const res = {};

// unit test cases for scanner controller. 
describe('unit testing for scannerController/scanQRCode', () => {
    it('handle success response', async () => {
        await scannerService.scanQRCode.mockResolvedValue(successResponse);
        await scannerController.scanQRCode(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle bad request response', async () => {
        await scannerService.scanQRCode.mockResolvedValue(badRequestResponse);
        await scannerController.scanQRCode(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, badRequestResponse);
    });

    it('handle internal server error', async () => {
        await scannerService.scanQRCode.mockResolvedValue(internalServerError);
        await scannerController.scanQRCode(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);

    });
});