import path from "path";
import { LocalStorage } from "node-localstorage";
var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    adminOrganizerService = container.resolve("adminOrganizerService"),
    adminOrganizerModel = container.resolve("adminOrganizerModel"),
    commonHelpers = container.resolve("commonHelpers")

jest.mock('../../../../../../modules/v1/admin/models/adminOrganizerModel');
jest.mock('../../../../../../helpers/commonHelpers');
jest.mock('../../../../../../utils/logger');

// Created adminOrganizerService function for admin getOrganizers.
describe('unit testing for adminOrganizerService/getOrganizers', () => {
    // prepare requestData
    const req = {}

    it('handle admin organizer list success response', async () => {
        const organizerList = await adminOrganizerModel.getOrganizers.mockResolvedValue({
            "id": "lejRej",
            "name": "Abhi Jain",
            "email": "abhi@mailinator.com",
            "address": "Vijay Nagar, Indore, Madhya Pradesh, India, 452010",
            "contact": "+91 8785487454",
            "organizationName": "Abhi organization service",
            "eventCount": 12,
            "usdAmount": 4100,
            "etbAmount": 1000,
            "status": 1,
            "currencySymbol": "$",
            "timeZone": "UTC +5:30",
            "image": "https://passhubstorage.blob.core.windows.net/organizer-profile-picture/6bq73rlvvz239b.webp?sv=2023-11-03&st=2024-05-07T05%3A50%3A38Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=QQ6UftIOFYRtp7gTvkf4aeX1WZzeymLzs1ud8lLufBY%3D"
        });

        const responseData = {
            'organizerList': organizerList()
        };

        const successResponseObj = { ...successResponse };
        successResponseObj.response = responseData

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminOrganizerService.getOrganizers(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle internal server error', async () => {
        await adminOrganizerModel.getOrganizers.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminOrganizerService.getOrganizers();
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(500);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});

// Created adminOrganizerService function for admin organizerDetails.
describe('unit testing for adminOrganizerService/organizerDetails', () => {
    // prepare requestData
    const req = { params: { organizerId: 'lejRej' } }

    it('handle admin organizer details success response', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        const organizerDetails = await adminOrganizerModel.getOrganizerDetails.mockResolvedValue({
            "id": "lejRej",
            "name": "Abhi Jain",
            "email": "abhi@mailinator.com",
            "address": "Vijay Nagar, Indore, Madhya Pradesh, India, 452010",
            "contact": "+91 8785487454",
            "organizationName": "Abhi organization service",
            "usdAmount": 4100,
            "etbAmount": 1000,
            "favouriteCount": 2,
            "image": "https://passhubstorage.blob.core.windows.net/organizer-profile-picture/6bq73rlvvz239b.webp?sv=2023-11-03&st=2024-05-07T05%3A50%3A38Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=QQ6UftIOFYRtp7gTvkf4aeX1WZzeymLzs1ud8lLufBY%3D"
        });

        const successResponseObj = { ...successResponse };
        successResponseObj.response = await organizerDetails()

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminOrganizerService.organizerDetails(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request for check invalid organizerId', async () => {
        // mock decrypt to return decoded organizerId
        await commonHelpers.decrypt.mockResolvedValue(0);

        // Mock adminOrganizerModel.getOrganizerDetails to check existance of organizerId
        await adminOrganizerModel.getOrganizerDetails.mockResolvedValue([]);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 159

        // Mocking commonHelpers.prepareResponse to get bad response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminOrganizerService.organizerDetails(req);
        expect(result.status_code).toBe(400);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(159);
    });

    it('handle internal server error', async () => {
        await adminOrganizerModel.getOrganizerDetails.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminOrganizerService.organizerDetails();
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(500);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});

// Created adminOrganizerService function for admin organizerFavouriteList.
describe('unit testing for adminOrganizerService/getUsersFavoritingOrganization', () => {
    // prepare requestData
    const req = { params: { organizerId: 'lejRej' } }

    it('handle admin organizer favourite list success response', async () => {

        await commonHelpers.decrypt.mockResolvedValue(1);
        await adminOrganizerModel.getOrganizerDetails.mockResolvedValue({ "id": "lejRej" });

        const favouriteList = await adminOrganizerModel.getUsersFavoritingOrganization({
            "favouriteList": [
                {
                    "id": "xbojag",
                    "name": "Shubham Sameliya",
                    "email": "shubham@mailinator.com",
                    "joinEvent": 0,
                    "upcomingEvents": 0,
                    "favouriteCount": 1,
                    "image": "https://passhubstorage.blob.core.windows.net/customer-profile-picture/6bqef5lvyzy4m1.webp?sv=2023-11-03&st=2024-05-09T08%3A38%3A49Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=2yEfnQdgvKJ76ABaJzezqrUIWBHSxGo%2FNJQIKz0axNo%3D"
                }
            ]
        })
        const successResponseObj = { ...successResponse };
        successResponseObj.response = favouriteList

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminOrganizerService.getUsersFavoritingOrganization(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request for check invalid organizerId', async () => {

        // mock decrypt to return decoded organizerId
        await commonHelpers.decrypt.mockResolvedValue(0);
        await adminOrganizerModel.getOrganizerDetails.mockResolvedValue([]);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 159

        // Mocking commonHelpers.prepareResponse to get bad response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminOrganizerService.getUsersFavoritingOrganization(req);
        expect(result.status_code).toBe(400);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(159);
    });

    it('handle internal server error', async () => {
        await adminOrganizerModel.getOrganizerDetails.mockRejectedValue(new Error('Internal Server Error'));
        await adminOrganizerModel.getUsersFavoritingOrganization.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminOrganizerService.getUsersFavoritingOrganization();
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(500);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});

// Created adminOrganizerService function for admin organizerTransactionList.
describe('unit testing for adminOrganizerService/getOrganizerTransactions', () => {
    // prepare requestData
    const req = { params: { organizerId: 'lejRej' } }

    it('handle admin organizer transactions list success response', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await adminOrganizerModel.getOrganizerDetails.mockResolvedValue({ "id": "lejRej" });

        const transactionList = await adminOrganizerModel.getOrganizerTransactions({
            "transactionList": [
                {
                    "id": "xbojag",
                    "transactionType": 1,
                    "totalAmount": 600,
                    "transactionDatetime": "2024-05-10T12:21:51.000Z"
                },
                {
                    "id": "penRe7",
                    "transactionType": 1,
                    "totalAmount": 600,
                    "transactionDatetime": "2024-05-10T12:20:20.000Z"
                },
                {
                    "id": "vbmOeY",
                    "transactionType": 1,
                    "totalAmount": 850,
                    "transactionDatetime": "2024-05-09T13:24:38.000Z"
                }
            ]
        })
        const successResponseObj = { ...successResponse };
        successResponseObj.response = transactionList

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminOrganizerService.getOrganizerTransactions(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request for check invalid organizerId', async () => {

        // mock decrypt to return decoded organizerId
        await commonHelpers.decrypt.mockResolvedValue(0);
        await adminOrganizerModel.getOrganizerDetails.mockResolvedValue([]);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 159

        // Mocking commonHelpers.prepareResponse to get bad response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminOrganizerService.getOrganizerTransactions(req);
        expect(result.status_code).toBe(400);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(159);
    });

    it('handle internal server error', async () => {
        await adminOrganizerModel.getOrganizerDetails.mockRejectedValue(new Error('Internal Server Error'));
        await adminOrganizerModel.getOrganizerTransactions.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminOrganizerService.getOrganizerTransactions();
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(500);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});

// Created adminOrganizerService function for admin organizerStaffList.
describe('unit testing for adminOrganizerService/getOrganizationsStaff', () => {
    // prepare requestData
    const req = { params: { organizerId: 'lejRej' } }

    it('handle admin organizer staff list success response', async () => {

        await commonHelpers.decrypt.mockResolvedValue(1);
        await adminOrganizerModel.getOrganizerDetails.mockResolvedValue({ "id": "lejRej" });

        const staffList = await adminOrganizerModel.getOrganizationsStaff({
            "transactionList": [
                {
                    "id": "xbojag",
                    "transactionType": 1,
                    "totalAmount": 600,
                    "transactionDatetime": "2024-05-10T12:21:51.000Z"
                },
                {
                    "id": "penRe7",
                    "transactionType": 1,
                    "totalAmount": 600,
                    "transactionDatetime": "2024-05-10T12:20:20.000Z"
                },
                {
                    "id": "vbmOeY",
                    "transactionType": 1,
                    "totalAmount": 850,
                    "transactionDatetime": "2024-05-09T13:24:38.000Z"
                }
            ]
        })
        const successResponseObj = { ...successResponse };
        successResponseObj.response = staffList

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminOrganizerService.getOrganizationsStaff(req);

        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request for check invalid organizerId', async () => {

        // mock decrypt to return decoded organizerId
        await commonHelpers.decrypt.mockResolvedValue(0);
        await adminOrganizerModel.getOrganizerDetails.mockResolvedValue([]);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 159

        // Mocking commonHelpers.prepareResponse to get bad response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminOrganizerService.getOrganizationsStaff(req);
        expect(result.status_code).toBe(400);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(159);
    });

    it('handle internal server error', async () => {

        await adminOrganizerModel.getOrganizerDetails.mockRejectedValue(new Error('Internal Server Error'));
        await adminOrganizerModel.getOrganizationsStaff.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminOrganizerService.getOrganizationsStaff();
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(500);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});

// Created adminOrganizerService function for admin changeOrganizerStatus.
describe('unit testing for adminOrganizerService/changeOrganizerStatus', () => {
    // prepare requestData
    const req = { params: { organizerId: 'lejRej' } }

    it('handle admin change organizer status success response', async () => {

        await commonHelpers.decrypt.mockResolvedValue(1);
        const validOrganizer = await adminOrganizerModel.getOrganizerCurrentStatus.mockResolvedValue({
            "id": "lejRej",
            "organization_id": 1,
            "status": 1
        });
        await adminOrganizerModel.validateIsEventsRunning(validOrganizer.organization_id)
        await adminOrganizerModel.checkPendingFundRelease(validOrganizer.organization_id)
        await adminOrganizerModel.setOrganizerActiveStatus(true)
        const successResponseObj = { ...successResponse };
        successResponseObj.response = {}

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminOrganizerService.changeOrganizerStatus(req);

        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request for check invalid organizerId', async () => {

        // mock decrypt to return decoded organizerId
        await commonHelpers.decrypt.mockResolvedValue(0);
        await adminOrganizerModel.getOrganizerCurrentStatus.mockResolvedValue([]);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 159

        // Mocking commonHelpers.prepareResponse to get bad response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminOrganizerService.changeOrganizerStatus(req);
        expect(result.status_code).toBe(400);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(159);
    });

    it('handle internal server error', async () => {
        await adminOrganizerModel.getOrganizerCurrentStatus.mockRejectedValue(new Error('Internal Server Error'));
        await adminOrganizerModel.validateIsEventsRunning.mockRejectedValue(new Error('Internal Server Error'));
        await adminOrganizerModel.checkPendingFundRelease.mockRejectedValue(new Error('Internal Server Error'));
        await adminOrganizerModel.setOrganizerActiveStatus.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminOrganizerService.changeOrganizerStatus();
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(500);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});