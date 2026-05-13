import { StatusCodes } from "http-status-codes";
import path from "path";
import { LocalStorage } from "node-localstorage";
let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    customerEventService = container.resolve("customerEventService"),
    CustomerEventModel = container.resolve("CustomerEventModel"),
    SearchModel = container.resolve("SearchModel"),
    commonHelpers = container.resolve("commonHelpers");

jest.mock('../../../../../modules/v1/event/models/CustomerEventModel');
jest.mock('../../../../../modules/v1/search/models/SearchModel');
jest.mock('../../../../../helpers/commonHelpers');
jest.mock('../../../../../utils/logger');



// Created customerEventService function for customerEventDetails.
describe('unit testing for customerEventService/customerEventDetails', () => {
    // prepare requestData
    const req = { params: { 'event_id': 'lejRej' } }

    it('handle customer event details success response', async () => {

        // mock decrypt to return decoded eventId
        await commonHelpers.decrypt.mockResolvedValue(1);
        await CustomerEventModel.validateEvents.mockResolvedValue({ "id": 1 });

        // Mock CustomerEventModel.validateEvents to check existance of event id
        await CustomerEventModel.validateEvents.mockResolvedValue([{ event_id: 1 }]);

        // Mock the behavior of CustomerEventModel.fetchCustomerEventDetails to return event details.
        const fetchCustomerEventDetails = await CustomerEventModel.fetchCustomerEventDetails.mockResolvedValue({
            "event_id": 1,
            "view_count": 0,
            "organizer_id": 4
        });

        const successResponseObj = {...successResponse};
        successResponseObj.response = await fetchCustomerEventDetails();

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await customerEventService.customerEventDetails(req);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');

    });

    it('handle bad request for check invalid event_id', async () => {

        // mock decrypt to return decoded eventId
        await commonHelpers.decrypt.mockResolvedValue(0);

        // Mock CustomerEventModel.validateEvents to check existance of event id
        await CustomerEventModel.validateEvents.mockResolvedValue([]);

        const badRequestResponseObj = {...badRequestResponse};
        badRequestResponseObj.code = 158

        // Mocking commonHelpers.prepareResponse to get bad response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await customerEventService.customerEventDetails(req);
        expect(result.status_code).toBe(400);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(158);
    });

    it('handle internal server error', async () => {
        // mock decrypt to return decoded eventId
        await commonHelpers.decrypt.mockResolvedValue(1);

        // Mock the behavior of SearchModel to return user data
        await CustomerEventModel.fetchCustomerEventDetails.mockRejectedValue(new Error('Internal Server Error'));

        commonHelpers.prepareResponse.mockResolvedValue(internalServerError)

        const result = await customerEventService.customerEventDetails(req);
        expect(result.status_code).toBe(500);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);

    });
});

describe('unit testing for customerEventService/fetchEventsTickets', () => {

    // prepare requestData
    const req = { params: { 'event_id': 'lejRej' } }

    it('handle event tickets success response', async () => {

        // Mock decrypt to return eventId.
        await commonHelpers.decrypt.mockResolvedValue(1);

        const validEvent = await CustomerEventModel.validateEvents.mockResolvedValue([{
            'id': 1,
            'ticket_purchase_end_date': '2023-11-22T00:00:00.000Z'
        }]);

        const ticketBooking = await CustomerEventModel.fetchTicketBooking.mockResolvedValue([
            {
                "ticket_id": "9avmeG",
                "ticket_type": "VIP",
                "ticket_price": 1500,
                "booked_count": 3,
                "remaining_count": 147,
                "ticket_per_person_quantity": 15,
                "description": "VIP ticket includes front-row seating and backstage access."
            },
            {
                "ticket_id": "DdwRb1",
                "ticket_type": "Platinum",
                "ticket_price": 800,
                "booked_count": 2,
                "remaining_count": 78,
                "ticket_per_person_quantity": 8,
                "description": "Platinum ticket includes premium seating and a souvenir gift."
            }
        ]);

        const response = {
            'ticket_purchase_end_date': await validEvent(),
            'event_tickets': await ticketBooking()
        }

        const successResponseObj = {...successResponse}
        successResponseObj.response = response;

        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);


        const result = await customerEventService.fetchEventsTickets(req);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
        expect(result.response).toHaveProperty('event_tickets');
    });

    it('handle bad request for check invalid event_id', async () => {

        // mock decrypt to return decoded eventId
        await commonHelpers.decrypt.mockResolvedValue(0);
        await CustomerEventModel.validateEvents.mockResolvedValue([]);


        const badRequestResponseObj = {...badRequestResponse};
        badRequestResponseObj.code = 158

        // Mocking commonHelpers.prepareResponse to get bad response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await customerEventService.fetchEventsTickets(req);
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(400);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(158);
    });

    it('handle internal server error', async () => {
        // Mock the behavior of SearchModel to return user data
        await CustomerEventModel.validateEvents.mockRejectedValue(new Error('Internal Server Error'));
        await CustomerEventModel.fetchTicketBooking.mockRejectedValue(new Error('Internal Server Error'));

        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await customerEventService.fetchEventsTickets(req);
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

describe('unit testing for customerEventService/fetchHomeData', () => {

    // prepare requestData
    const req = { user: { 'user_id': 4 } }

    it('handle home events success response', async () => {

        await SearchModel.fetchlatLong.mockResolvedValue({
            'latitude': 22.67346,
            'longitude': 75.82102
        });

        await SearchModel.fetchNearbyEventsData.mockResolvedValue([
            { 'id': 1 },
            { 'cover_image': '6bqedllp862x4p.webp' }
        ]);

        await SearchModel.fetchBasedOnBookingEventsData.mockResolvedValue([
            { 'id': 1 },
            { 'cover_image': '6bqedllp862x4p.webp' }
        ]);

        commonHelpers.prepareResponse.mockResolvedValue({
            'code': 200,
            'response': {
                'nearby_events': {
                    "event_list": [
                        {
                            "id": "xbojag",
                            "event_name": "2 Day world cup 2024",
                            "event_type": 1,
                            "start_date": "2024-03-02",
                            "end_date": "2024-03-02",
                            "address": "LIG Colony, Indore",
                            "favourite_status": 1,
                            "min_price": 500,
                            "max_price": 1500,
                            "cover_image": "https://passhubstorage.blob.core.windows.net/organizer-event-cover-images/6bqbvzlrkb2pg7.webp?sv=2023-11-03&st=2024-01-19T07%3A14%3A56Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=RMo%2Bnxhm5EIpV5t8OZzwcCDKDV%2BBo36qo96JcbkL3co%3D",
                            "distance": 4.26
                        }
                    ]
                },
                'based_on_your_view': {
                    "event_list": [
                        {
                            "id": "vbmOeY",
                            "event_name": "1 Day world cup 2024",
                            "event_type": 1,
                            "start_date": "2024-03-01",
                            "end_date": "2024-03-01",
                            "address": "MR-9 square",
                            "favourite_status": 1,
                            "min_price": 500,
                            "max_price": 1500,
                            "cover_image": "https://passhubstorage.blob.core.windows.net/organizer-event-cover-images/6bqbvzlrkaxscl.webp?sv=2023-11-03&st=2024-01-19T07%3A11%3A13Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=2OFdDQ%2Fn1p2A4D%2FGma%2FOmpPC%2FA04qbQ1EfGbEW74%2F2k%3D",
                            "distance": 4.96
                        }
                    ]
                }
            }
        });

        const result = await customerEventService.fetchHomeData(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
        expect(result.response).toHaveProperty('nearby_events');
        expect(result.response.nearby_events).toHaveProperty('event_list');
        expect(result.response).toHaveProperty('based_on_your_view');
        expect(result.response.based_on_your_view).toHaveProperty('event_list');
    });

    it('handle internal server error', async () => {
        // Mock the behavior of SearchModel to return user data
        await SearchModel.fetchlatLong.mockRejectedValue(new Error('Internal Server Error'));
        await SearchModel.fetchNearbyEventsData.mockRejectedValue(new Error('Internal Server Error'));
        await SearchModel.fetchBasedOnBookingEventsData.mockRejectedValue(new Error('Internal Server Error'));

        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await customerEventService.fetchHomeData(req);
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
        
    });
});


describe('unit test cases for customerEventService/eventFeedbacks', () => {
    const requestBody = {}, requestParams = {}, userData = {};

    it('handle success response for event feedback', async () => {
        // mock commonHelpers.decrypt to decrypt id's
        commonHelpers.decrypt.mockResolvedValue(1);

        await CustomerEventModel.validateEvents.mockResolvedValue([{
            event_id: 1
        }]);

        // mock CustomerEventModel.saveFeedbacks functiion to save feedback successfully
        await CustomerEventModel.saveFeedbacks.mockResolvedValue({ 'feedback_id': 1 });

        commonHelpers.prepareResponse.mockResolvedValue({
            'status_code': StatusCodes.OK,
            'code': 200,
            'response': {}
        });

        // call event feedback function
        const result = await customerEventService.eventFeedbacks(requestBody, requestParams, userData);

        // Verify the result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request for check invalid event_id', async () => {
        // mock commonHelpers.decrypt to decrypt id's
        commonHelpers.decrypt.mockResolvedValue(0);

        // mock CustomerEventModel.validateEvents functiion
        await CustomerEventModel.validateEvents.mockResolvedValue([]);

        const badRequestResponseObj = {...badRequestResponse};
        badRequestResponseObj.code = 145;

        // mock commonHelpers.prepareResponse functiion 
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        // call event feedback function
        const result = await customerEventService.eventFeedbacks(requestBody, requestParams, userData);

        // Verify the result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(145);
    });

    it('handle internal server error response', async () => {
        // mock commonHelpers.decrypt to decrypt id's
        commonHelpers.decrypt.mockResolvedValue(0);

        // mock CustomerEventModel.validateEvents functiion
        await CustomerEventModel.validateEvents.mockResolvedValue(new Error('Internal Server Error'));

        // mock commonHelpers.prepareResponse functiion 
        commonHelpers.prepareResponse.mockResolvedValue({
            'status_code': StatusCodes.INTERNAL_SERVER_ERROR,
            'code': 500
        });

        // call event feedback function
        const result = await customerEventService.eventFeedbacks(requestBody, requestParams, userData);

        // Verify the result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });

});