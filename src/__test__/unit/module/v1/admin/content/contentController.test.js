import path from "path";
import { LocalStorage } from "node-localstorage";
var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    adminContentController = container.resolve("adminContentController"),
    adminContentService = container.resolve("adminContentService"),
    responseHandler = container.resolve("responseHandler");

// Import and mock dependencies
jest.mock('../../../../../../modules/v1/admin/services/adminContentService');
jest.mock('../../../../../../middlewares/responseHandler');


// Mock response object
const mockRes = () => {
    const res = {};
    res.render = jest.fn(); // Mock `render` method
    return res;
};

// Common test data
const req = { body: {}, headers: {} };
const res = {};

// Create controller for admin update static page content data.
describe('unit testing for adminContentController/updateStaticPageContentData', () => {

    it('handle a admin update static content page success response', async () => {
        await adminContentService.updateStaticPageContentData.mockResolvedValue(successResponse);
        await adminContentController.updateStaticPageContentData(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('should handle internal server error', async () => {
        await adminContentService.updateStaticPageContentData.mockResolvedValue(internalServerError);
        await adminContentController.updateStaticPageContentData(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

// Create controller for admin static page content data.
describe('unit testing for adminContentController/getAdminStaticPageContentData', () => {

    it('handle a admin static content page success response', async () => {
        await adminContentService.getAdminStaticPageContentData.mockResolvedValue(successResponse);
        await adminContentController.getAdminStaticPageContentData(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('should handle internal server error', async () => {
        await adminContentService.getAdminStaticPageContentData.mockResolvedValue(internalServerError);
        await adminContentController.getAdminStaticPageContentData(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, internalServerError);
    });
});

describe('unit testing for adminContentController/getStaticPageContentData', () => {
    it('handle success respone', async () => {
        const mockServiceResponse = { title: 'test title', content: 'test content' };
        adminContentService.getStaticPageContentData.mockResolvedValue(mockServiceResponse);
        const res = mockRes();
        await adminContentController.getStaticPageContentData(req, res);
        expect(res.render).toHaveBeenCalledWith('static_content.ejs', {
            title: 'test title',
            fetchData: 'test content',
            base_url: process.env.ASSETS_URL_BASE,
        });
    });
});

