import path from "path";
import { LocalStorage } from "node-localstorage";
var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    adminCustomerService = container.resolve("adminCustomerService"),
    adminCustomerModel = container.resolve("adminCustomerModel"),
    DateTimeUtil = container.resolve("DateTimeUtil"),
    commonHelpers = container.resolve("commonHelpers")

jest.mock('../../../../../../modules/v1/admin/models/adminCustomerModel');
jest.mock('../../../../../../helpers/commonHelpers');
jest.mock('../../../../../../utils/DateTimeUtil');
jest.mock('../../../../../../utils/logger');

// Created adminCustomerService function for admin getCustomers.
describe('unit testing for adminCustomerService/getCustomers', () => {
    // prepare requestData
    const requestQuery = { pageNo: 1, search: "" };

    it('handle admin customer list success response', async () => {
        const customerList = await adminCustomerModel.getCustomers.mockResolvedValue([{
            "id": "10",
            "name": "Shubham Sameliya",
            "email": "shubham@mailinator.com",
            "status": 1,
            "image": "https://passhubstorage.blob.core.windows.net/customer-profile-picture/6bqef5lvyzy4m1.webp?sv=2023-11-03&st=2024-05-09T08%3A38%3A49Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=2yEfnQdgvKJ76ABaJzezqrUIWBHSxGo%2FNJQIKz0axNo%3D"
        }]);
        commonHelpers.encrypt.mockResolvedValue("xbojag");
        const successResponseObj = { ...successResponse };
        successResponseObj.response = { customerList }

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminCustomerService.getCustomers(requestQuery);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result.response).toHaveProperty('customerList');
    });

    it('handle internal server error', async () => {
        await adminCustomerModel.getCustomers.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminCustomerService.getCustomers();
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

// Created adminCustomerService function for admin customerDetails.
describe('unit testing for adminCustomerService/customerDetails', () => {
    // prepare requestData
    const req = { params: { customerId: 'lejRej' } }

    it('handle admin customer details success response', async () => {

        await commonHelpers.decrypt.mockResolvedValue(1);
        const customerDetails = await adminCustomerModel.getCustomerDetails.mockResolvedValue({
            "id": "penRe7",
            "name": "Ambhuj",
            "email": "ambhuj@mailinator.com",
            "image": "https://passhubstorage.blob.core.windows.net/customer-profile-picture/6bqkq0lvw7usp2.webp?sv=2023-11-03&st=2024-05-07T09%3A56%3A54Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=fc0ilFS0yUBy5prUbKMzRi1vpn0elJy2oWXRiV6S1Gc%3D",
            "favouriteCount": 2
        });

        const successResponseObj = { ...successResponse };
        successResponseObj.response = await customerDetails()

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminCustomerService.customerDetails(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request for check invalid customerId', async () => {
        // mock decrypt to return decoded customerId
        await commonHelpers.decrypt.mockResolvedValue(0);

        // Mock adminCustomerModel.getCustomerDetails to check existance of customerId
        await adminCustomerModel.getCustomerDetails.mockResolvedValue([]);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 160

        // Mocking commonHelpers.prepareResponse to get bad response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminCustomerService.customerDetails(req);
        expect(result.status_code).toBe(400);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(160);
    });

    it('handle internal server error', async () => {
        await adminCustomerModel.getCustomerDetails.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminCustomerService.customerDetails();
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(500);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});

// Created adminCustomerService function for admin getCustomerPurchasedEvents.
describe('unit testing for adminCustomerService/getCustomerPurchasedEvents', () => {
    // prepare requestData
    const req = { params: { customerId: 'lejRej' }, query: { pageNo: 1 } }

    it('handle admin customer events list success response', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await adminCustomerModel.getCustomerCurrentStatus.mockResolvedValue({ "id": "lejRej" });
        const customerEventList = await adminCustomerModel.getCustomerPurchasedEvents.mockResolvedValue([
            {
                "id": "4",
                "eventName": "Windows classification events",
                "location": " 501-504, Fifth Floor, Krishna Tower, Pipliyahana Rd, above ICICI Bank, opposite Scheme No. 140, Brajeshwari Extension, Greater Brajeshwari, Indore, Madhya Pradesh 452016",
                "minPrice": 150,
                "maxPrice": 250,
                "totalPrice": 800,
                "startDate": "2024-05-21",
                "endDate": "2024-05-21",
                "startAt": "11:00:00",
                "endAt": "15:30:00",
                "fundReleased": 0,
                "organizerName": "Raj sharma",
                "currencySymbol": "ብር",
                "timeZone": "UTC +5:30",
                "coverImage": "https://passhubstorage.blob.core.windows.net/organizer-event-cover-images/6bqm30lwexw8x7.webp?sv=2023-11-03&st=2024-05-20T12%3A25%3A40Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=wIArUSOVlY4za59iqBGXqINdxm2zFm25Vh26Nc2Bh0I%3D"
            }
        ]);
        commonHelpers.encrypt.mockResolvedValue("Pdy7aQ");
        DateTimeUtil.changeFormat.mockResolvedValue("2025-01-27 16:40:00");

        const successResponseObj = { ...successResponse };
        successResponseObj.response = { customerEventList }

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminCustomerService.getCustomerPurchasedEvents(req);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result.response).toHaveProperty('customerEventList');
    });

    it('handle bad request for check invalid customerId', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await adminCustomerModel.getCustomerCurrentStatus.mockResolvedValue(false);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 160;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminCustomerService.getCustomerPurchasedEvents(req);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(160);
    });

    it('handle internal server error', async () => {
        await adminCustomerModel.getCustomerCurrentStatus.mockRejectedValue(new Error('Internal Server Error'));
        await adminCustomerModel.getCustomerPurchasedEvents.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminCustomerService.getCustomerPurchasedEvents();
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

// Created adminCustomerService function for admin customerFavouritesList.
describe('unit testing for adminCustomerService/getCustomersFavourites', () => {
    // prepare requestData
    const req = { params: { customerId: 'lejRej' }, query: { pageNo: 1 } };

    it('handle admin customer favourite organizers list success response', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await adminCustomerModel.getCustomerCurrentStatus.mockResolvedValue(true);
        const customerFavouriteList = await adminCustomerModel.getCustomersFavourites.mockResolvedValue([
            {
                "id": 1,
                "name": "Abhi Jain",
                "email": "abhi@mailinator.com",
                "address": "Vijay Nagar, Indore, Madhya Pradesh, India, 452010",
                "contact": "+91 8785487454",
                "organizationName": "Abhi organization service",
                "eventCount": 12,
                "usdAmount": 4100,
                "etbAmount": 1000,
                "currencySymbol": "$",
                "timeZone": "UTC +5:30",
                "image": "https://passhubstorage.blob.core.windows.net/organizer-profile-picture/6bq73rlvvz239b.webp?sv=2023-11-03&st=2024-05-07T05%3A50%3A38Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=QQ6UftIOFYRtp7gTvkf4aeX1WZzeymLzs1ud8lLufBY%3D"
            }
        ]);

        commonHelpers.encrypt.mockResolvedValue("lejRej");

        const successResponseObj = { ...successResponse };
        successResponseObj.response = { customerFavouriteList };
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminCustomerService.getCustomersFavourites(req);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request for check invalid customerId', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await adminCustomerModel.getCustomerCurrentStatus.mockResolvedValue(false);
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 160;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminCustomerService.getCustomersFavourites(req);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(160);
    });

    it('handle internal server error', async () => {
        await adminCustomerModel.getCustomerCurrentStatus.mockRejectedValue(new Error('Internal Server Error'));
        await adminCustomerModel.getCustomersFavourites.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminCustomerService.getCustomersFavourites();
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(500);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});

// Created adminCustomerService function for change admin customerStatus.
describe('unit testing for adminCustomerService/changeCustomerStatus', () => {
    // prepare requestData
    const req = { params: { customerId: 'lejRej' }, user: { admin_id: 1 } };

    it('handle admin change customer status success response', async () => {
        await DateTimeUtil.getCurrentDateTime.mockResolvedValue("2025-01-27 13:33:32");
        await commonHelpers.decrypt.mockResolvedValue(1);
        await adminCustomerModel.getCustomerCurrentStatus.mockResolvedValue({ status: 1 });
        await adminCustomerModel.setCustomerActiveStatus.mockResolvedValue(true);
        await adminCustomerModel.createAdminActivities.mockResolvedValue(true);
        const successResponseObj = { ...successResponse };
        successResponseObj.response = {};
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);
        const result = await adminCustomerService.changeCustomerStatus(req);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request for check invalid customerId', async () => {
        // mock decrypt to return decoded organizerId
        await DateTimeUtil.getCurrentDateTime.mockResolvedValue("2025-01-27 13:33:32");
        await commonHelpers.decrypt.mockResolvedValue(1);
        await adminCustomerModel.getCustomerCurrentStatus.mockResolvedValue(false);
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 160;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await adminCustomerService.changeCustomerStatus(req);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(160);
    });

    it('handle internal server error', async () => {
        await DateTimeUtil.getCurrentDateTime.mockResolvedValue("2025-01-27 13:33:32");
        await commonHelpers.decrypt.mockResolvedValue(1);
        await adminCustomerModel.getCustomerCurrentStatus.mockResolvedValue({ status: 0 });
        await adminCustomerModel.setCustomerActiveStatus.mockResolvedValue(true);
        await adminCustomerModel.createAdminActivities.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminCustomerService.changeCustomerStatus();
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});