import path from "path";
import { LocalStorage } from "node-localstorage";
let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    adminEventService = container.resolve("adminEventService"),
    adminEventModel = container.resolve("adminEventModel"),
    DateTimeUtil = container.resolve("DateTimeUtil"),
    commonHelpers = container.resolve("commonHelpers")

jest.mock('../../../../../../modules/v1/admin/models/adminEventModel');
jest.mock('../../../../../../helpers/commonHelpers');
jest.mock('../../../../../../utils/DateTimeUtil');
jest.mock('../../../../../../utils/logger');

// Created adminEventService function for admin getEvents.
describe('unit testing for adminEventService/getEvents', () => {
    // prepare requestData
    const req = {query: {pageNo:0, search: "", organizerId: "", eventStatus: 1, type:0, startDate: "", endDate: "", fundRelease: 0}}

    it('handle admin events list success response', async () => {
        const eventList = await adminEventModel.getEvents.mockResolvedValue([{
            "id": 1,
            "eventName": "Fancy dress competion",
            "location": "Sayaji hotel",
            "minPrice": 150,
            "maxPrice": 250,
            "totalSales": 1750,
            "startDate": "2024-05-08",
            "endDate": "2024-05-14",
            "startAt": "11:00:00",
            "endAt": "15:30:00",
            "fundReleased": 0,
            "userName": "Abhi Jain",
            "currencySymbol": "$",
            "timeZone": "UTC +5:30",
            "coverImage": "https://passhubstorage.blob.core.windows.net/organizer-event-cover-images/6bq73rlvvz3fxo.webp?sv=2023-11-03&st=2024-05-07T05%3A51%3A41Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=aX2edDx%2Biw5O%2Bv3oC3bg30wPwKZp87BLvyer8cCOnOM%3D"
        }]);

        commonHelpers.encrypt.mockResolvedValue(1);
        DateTimeUtil.changeFormat.mockResolvedValue("2025-01-27");

        const successResponseObj = { ...successResponse };
        successResponseObj.response = {'eventList': eventList()};
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminEventService.getEvents(req);
        expect(result.code).toBe(200);
        expect(result.status_code).toBe(200);
        expect(result.response).toHaveProperty('eventList');
    });

    it('handle internal server error', async () => {
        await adminEventModel.getEvents.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminEventService.getEvents();
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

// Created adminEventService function for admin eventDetails.
describe('unit testing for adminEventService/eventDetails', () => {
    // prepare requestData
    const req = { params: { eventId: 'lejRej' } }

    it('handle admin events details success response', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        const eventDetails = await adminEventModel.getEventDetails.mockResolvedValue({
            "eventDetails": {
                "id": "lejRej",
                "coverImage": "https://passhubstorage.blob.core.windows.net/organizer-event-cover-images/6bq73rlvvz3fxo.webp?sv=2023-11-03&st=2024-05-07T05%3A51%3A41Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=aX2edDx%2Biw5O%2Bv3oC3bg30wPwKZp87BLvyer8cCOnOM%3D",
                "profileImage": "https://passhubstorage.blob.core.windows.net/organizer-profile-picture/6bq73rlvvz239b.webp?sv=2023-11-03&st=2024-05-07T05%3A50%3A38Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=QQ6UftIOFYRtp7gTvkf4aeX1WZzeymLzs1ud8lLufBY%3D",
                "eventName": "Fancy dress competion",
                "startDate": "2024-05-08",
                "endDate": "2024-05-14",
                "startAt": "11:00:00",
                "endAt": "15:30:00",
                "favouriteCount": 2,
                "fundReleased": 1,
                "organizationName": "Abhi organization service",
                "bio": "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book.",
                "location": "Sayaji hotel",
                "minPrice": 150,
                "maxPrice": 250,
                "currencySymbol": "$",
                "timeZone": "UTC +5:30",
                "totalSales": 3500
            },
            "tickets": [
                {
                    "ticketType": "VIP",
                    "price": 250,
                    "quantity": 50,
                    "bookedQuantity": 7,
                    "soldAmount": 1750
                },
                {
                    "ticketType": "Platinum",
                    "price": 150,
                    "quantity": 100,
                    "bookedQuantity": 0,
                    "soldAmount": 0
                }
            ]
        });

        const successResponseObj = { ...successResponse };
        successResponseObj.response = await eventDetails()
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminEventService.eventDetails(req);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request for check invalid eventId', async () => {
        // mock decrypt to return decoded eventId
        await commonHelpers.decrypt.mockResolvedValue(0);
        await adminEventModel.getEventDetails.mockResolvedValue(false);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 145;

        // Mocking commonHelpers.prepareResponse to get bad response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminEventService.eventDetails(req);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(145);
    });

    it('handle internal server error', async () => {
        await adminEventModel.getEventDetails.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminEventService.eventDetails();
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

// Created adminEventService function for admin eventDelete.
describe('unit testing for adminEventService/deleteEvent', () => {
    // prepare requestData
    const req = { params: { eventId: 'lejRej' }, user: {admin_id: 2} }

    it('handle admin events delete success response', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await adminEventModel.getEventDetails.mockResolvedValue({ id: 1 });
        await adminEventModel.setEventDelete.mockResolvedValue(1);
        await adminEventModel.createAdminActivities.mockResolvedValue(true);

        const successResponseObj = { ...successResponse };
        successResponseObj.response = {}
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminEventService.deleteEvent(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
    });

    it('handle bad request for check invalid eventId', async () => {
        // mock decrypt to return decoded eventId
        await commonHelpers.decrypt.mockResolvedValue(1);
        await adminEventModel.getEventDetails.mockResolvedValue(false);
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 145;

        // Mocking commonHelpers.prepareResponse to get bad response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminEventService.deleteEvent(req);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(145);
    });

    it('handle internal server error', async () => {
        await adminEventModel.getEventDetails.mockRejectedValue(new Error('Internal Server Error'));
        await adminEventModel.getEventDetails.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminEventService.deleteEvent();
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

// Created adminEventService function for admin releaseEventFund.
describe('unit testing for adminEventService/releaseEventFund', () => {
    // prepare requestData
    const req = { params: { eventId: 'lejRej' }, user: {admin_id: 2} }

    it('handle admin events event fund released success response', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await adminEventModel.getEventDetails.mockResolvedValue({ id: 1 });
        await adminEventModel.setEventFundRelease.mockResolvedValue(1);
        await adminEventModel.createAdminActivities.mockResolvedValue(true);

        const successResponseObj = { ...successResponse };
        successResponseObj.response = {}

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminEventService.releaseEventFund(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
    });

    it('handle bad request for check invalid eventId', async () => {
        // mock decrypt to return decoded eventId
        await commonHelpers.decrypt.mockResolvedValue(1);

        // Mock adminEventModel.releaseEventFund to check existance of event id
        await adminEventModel.getEventDetails.mockResolvedValue(false);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 145

        // Mocking commonHelpers.prepareResponse to get bad response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminEventService.releaseEventFund(req);
        expect(result.status_code).toBe(400);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(145);
    });

    it('handle internal server error', async () => {
        await adminEventModel.getEventDetails.mockRejectedValue(new Error('Internal Server Error'));
        await adminEventModel.setEventFundRelease.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminEventService.releaseEventFund();
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});