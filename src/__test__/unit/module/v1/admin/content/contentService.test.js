import path from "path";
import { LocalStorage } from "node-localstorage";
var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    adminContentService = container.resolve("adminContentService"),
    adminContentModel = container.resolve("adminContentModel"),
    commonHelpers = container.resolve("commonHelpers")

jest.mock('../../../../../../modules/v1/admin/models/adminContentModel');
jest.mock('../../../../../../helpers/commonHelpers');
jest.mock('../../../../../../utils/logger');

// Created adminContentService function for admin update static page content data.
describe('unit testing for adminContentService/updateStaticPageContentData', () => {
    // prepare requestData
    const requestUser = { admin_id: 1 }, 
        requestBody = { app_type: "customer", page_type: "about_us", language: "en", content: '<p>This is testing content</p>' };

    it('handle success response when static content insert successfully', async () => {
        await adminContentModel.getContentData.mockResolvedValue(false);
        await adminContentModel.saveContentPage.mockResolvedValue(true);
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        const result = await adminContentService.updateStaticPageContentData(requestUser, requestBody);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle success response when static content update successfully', async () => {
        await adminContentModel.getContentData.mockResolvedValue(true);
        await adminContentModel.setContentPage.mockResolvedValue(true);
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        const result = await adminContentService.updateStaticPageContentData(requestUser, requestBody);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle internal server error', async () => {
        await adminContentModel.getContentData.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminContentService.updateStaticPageContentData();
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

// Created adminContentService function for admin static page content data.
describe('unit testing for adminContentService/getAdminStaticPageContentData', () => {
    // prepare requestData
    const requestParams = { app_type: "customer", page_type: "about_us", language: "en" };

    it('handle admin static page content success response', async () => {
        const fetchStaticContent = await adminContentModel.getContentData.mockResolvedValue("This is about us page.");
        const successResponseObj = { ...successResponse };
        successResponseObj.response = { fetchStaticContent }
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminContentService.getAdminStaticPageContentData(requestParams);
        expect(result.code).toBe(200);
        expect(result.response).toHaveProperty('fetchStaticContent');
    });

    it('handle internal server error', async () => {
        await adminContentModel.getContentData.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminContentService.getAdminStaticPageContentData(requestParams);
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

// unit test cases for getStaticPageContentData service function
describe('unit testing for adminContentService/getStaticPageContentData', () => {
    const requestParams = { app_type: "customer", page_type: "about_us", language: "en" };

    it('handle internal server error response', async () => {
        await adminContentModel.getContentData.mockRejectedValue(new Error('Internal server error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await adminContentService.getStaticPageContentData(requestParams);
        expect(result.code).toBe(500);
    });

    it('handle when content return successfully', async () => {
        await adminContentModel.getContentData.mockResolvedValue({ content: `<p>this is testing content</p>` });
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await adminContentService.getStaticPageContentData(requestParams);
        expect(result).toHaveProperty('title');
        expect(result).toHaveProperty('content');
    });
});