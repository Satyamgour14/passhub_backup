import path from "path";
import { LocalStorage } from "node-localstorage";
import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
import responseCodeConstant from '~/constants/responseCodeConstant';

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalErrorResponse = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;


// import the dependency
const container = require('~/dependency'),
    organizerEventService = container.resolve("organizerEventService"),
    OrganizerEventModel = container.resolve("OrganizerEventModel"),
    logger = container.resolve("logger"),
    commonHelpers = container.resolve("commonHelpers");

// Mock dependencies
jest.mock('../../../../../modules/v1/event/models/OrganizerEventModel');
jest.mock('../../../../../helpers/commonHelpers');
jest.mock('../../../../../utils/logger');


// prepare test req data
const requestData = {},
    requestFiles = {},
    userData = {},
    params = {},

    eventDetails = {
        'cover_image': 'https://passhubstorage.blob.core.windows.net/organizer-event-cover-images/31atc1cvhlsd7ddow.webp?sv=2023-11-03&st=2024-02-08T12%3A36%3A34Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=NT0nr6p58m8szxYYP%2FaJXc18o9SshYIqbXbrBZQsbno%3D',
        'organization_id': 1,
        'event_id': 1,
        'organizer_id': 2,
        'created_by': 2,
        'event_name': 'Open music event',
        'description': 'Lorem Ipsum is simply dummy text',
        'status': 1,
        'is_deleted': 0,
        'address': '123 Main Street, Anytown, USA',
        'latitude': '22.45120000',
        'longitude': '77.4630000',
        'start_at': '09:30:00',
        'end_at': '15:00:00',
        'event_type': 0,
        'fund_released': 0,
        'start_date': '2024-09-11',
        'end_date': '2024-09-15',
        'min_price': 100,
        'max_price': 500,
        'created_by_name': 'John Doe',
        'remaining_quantity': 500,
    },
    eventTickets = [
        {
            "id": "lejRej",
            "ticket_type": "VIP",
            "quantity": 50,
            "booked_quantity": 0,
            "description": "VIP ticket includes front-row seating and backstage access.",
            "price": 250,
            "max_ticket_per_person": 15,
            "status": 1
        }
    ];

// bad request respone
let badRequestResponseObj = { ...badRequestResponse };
badRequestResponseObj.code = 145;


// Unit test case for the createEvent function in organizerEventService
describe('unit testing for organizerEventService/createEvent', () => {

    it('handle success response', async () => {
        // Mock the isValidJson function to validate ticket JSON data
        commonHelpers.isValidJson.mockResolvedValue(true);

        // mock the checkImageObjectPresence
        commonHelpers.checkImageObjectPresence.mockResolvedValue(true);
        commonHelpers.prepareEventDataObject.mockResolvedValue(eventDetails);

        // Mock the behavior of OrganizerEventModel.createEventWithTransaction to return event ID
        OrganizerEventModel.createEventWithTransaction.mockResolvedValue(1);

        // Mock commonHelpers.getResponseCode to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        // Call the createEvent function
        const result = await organizerEventService.createEvent(requestData, userData, requestFiles);

        // Verify the result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle bad request response', async () => {

        // Mock the isValidJson function to validate ticket JSON data
        commonHelpers.isValidJson.mockResolvedValue(true);

        // Mock the behavior of OrganizerEventModel.createEventWithTransaction to return false
        OrganizerEventModel.createEventWithTransaction.mockResolvedValue(false);

        badRequestResponseObj.code = 195;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await organizerEventService.createEvent(requestData, userData, requestFiles);

        expect(result.status_code).toBe(400);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(195);
    });

    it('handle internal server error', async () => {

        // Mock the behavior of OrganizerEventModel to simulate an internal server error
        await OrganizerEventModel.createEventWithTransaction.mockRejectedValue(new Error('Internal Server Error'));

        // Mock prepareResponse function for internal server error
        commonHelpers.prepareResponse.mockResolvedValue(internalErrorResponse);

        // Call the createEvent function
        const result = await organizerEventService.createEvent(requestData, userData, requestFiles);

        // Verify the result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
        expect(result).toHaveProperty('response');
    });

});


// Unit test case for the organizerEventListService function in organizerEventService
describe('unit testing for organizerEventService/organizerEventListService', () => {
    // Prepare test data
    const eventList = [
        {
            "cover_image": "http://localhost:4200/uploads/organizer/event_cover_images/31atcao5ll3dmkfz.webp",
            "event_name": "test event",
            "address": "Lorem Ipsum is simply dummy text.",
            "start_date": "2023-08-01",
            "end_date": "2023-08-05",
            "event_type": "Free",
            "event_id": "lejRej",
            "min_price": null,
            "max_price": null,
            "booked_tickets": 100,
            "created_by": "devid miller",
            "remaining_quantity": 250,
            "favourite_status": 0,
            "currency_id": 2,
            "time_zone": "UTC +5:30",
        }
    ];

    it('handle success response', async () => {

        // Mock the behavior of OrganizerEventModel.fetchEventList to return event ID
        await OrganizerEventModel.fetchEventList.mockResolvedValue({ 'event_count': 1 });

        // Mock the behavior of OrganizerEventModel.fetchEventList to return event ID
        await OrganizerEventModel.fetchEventList.mockResolvedValue(eventList);

        // Mock commonHelpers.encryptObjectKey to encrypt event Id
        commonHelpers.encryptObjectKey.mockResolvedValue(true);

        let successResponseObj = {...successResponse}
        successResponseObj.response = {
            "eventCount": 1,
            "eventList": eventList
        }

        // Mock commonHelpers.getResponseCode to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        // Call the organizerEventListService function
        const result = await organizerEventService.organizerEventListService(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result.response).toHaveProperty('eventCount');
        expect(result.response).toHaveProperty('eventList');
    });

    it('handle internal server error', async () => {

        // Mock the behavior of OrganizerEventModel to simulate an internal server error
        await OrganizerEventModel.fetchEventList.mockRejectedValue(new Error('Internal Server Error'));

        // Mock prepareResponse function for internal server error
        commonHelpers.prepareResponse.mockResolvedValue(internalErrorResponse);

        // Call the organizerEventListService function
        const result = await organizerEventService.organizerEventListService(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
        expect(result).toHaveProperty('response');
    });

});


// unit test cases for the editEventDetails function
describe('unit testing for organizerEventService/editEventDetails', () => {

    it('handle success response', async () => {

        //mock decrypt function to decrypt event id
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock OrganizerEventModel.organizerEventDetails to check event existance
        await OrganizerEventModel.organizerEventDetails.mockResolvedValue(eventDetails);

        // mock checkImageObjectPresence function
        commonHelpers.checkImageObjectPresence.mockResolvedValue(true);

        // mock prepareEventDataObject function
        commonHelpers.prepareEventDataObject.mockResolvedValue(eventDetails);

        // mock OrganizerEventModel.updateEventDetails to update event details
        await OrganizerEventModel.updateEventDetails.mockResolvedValue(true);

        // mock prepareResponse for success response
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        // Call the editEventDetails function
        const result = await organizerEventService.editEventDetails(requestData, requestFiles, userData, params);

        // Verify the result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request response', async () => {
        //mock decrypt function to decrypt event id
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock OrganizerEventModel.organizerEventDetails for event not exist
        await OrganizerEventModel.organizerEventDetails.mockResolvedValue(undefined);

        badRequestResponseObj.code = 145;
        // mock prepareResponse for success response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        // Call the editEventDetails function
        const result = await organizerEventService.editEventDetails(requestData, requestFiles, userData, params);

        // Verify the result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(145);
        expect(result).toHaveProperty('response');
    });

    it('handle internal server error', async () => {
        // mock OrganizerEventModel.organizerEventDetails
        await OrganizerEventModel.organizerEventDetails.mockRejectedValue(new Error('Internal Server Error'));

        // Mock prepareResponse function for internal server error
        commonHelpers.prepareResponse.mockResolvedValue(internalErrorResponse);

        // Call the editEventDetails function
        const result = await organizerEventService.editEventDetails(requestData, requestFiles, userData, params);

        // Verify the result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
        expect(result).toHaveProperty('response');
    });

});


// unit test cases for promoteEvent function
describe('unit test cases for organizerEventService/promoteEvent', () => {

    it('handle success response', async () => {
        //mock decrypt function to decrypt event id
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock OrganizerEventModel.organizerEventDetails function to fetch event details 
        await OrganizerEventModel.organizerEventDetails.mockResolvedValue(eventDetails);

        // mock OrganizerEventModel.updateEventStatus to successfully promot event 
        await OrganizerEventModel.updateEventStatus.mockResolvedValue(true);

        // Mock commonHelpers.getResponseCode to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        // call promotEvent function
        const result = await organizerEventService.promoteEvent(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');

    });

    it('handle bad request response', async () => {
        //mock decrypt function to decrypt event id
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock OrganizerEventModel.organizerEventDetails for event not exist
        await OrganizerEventModel.organizerEventDetails.mockResolvedValue(undefined);

        // mock prepareResponse for bad request response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        // Call the promoteEvent function
        const result = await organizerEventService.promoteEvent(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(145);
        expect(result).toHaveProperty('response');

    });

    it('handle internal server error', async () => {
        // mock OrganizerEventModel.organizerEventDetails
        await OrganizerEventModel.organizerEventDetails.mockRejectedValue(new Error('Internal Server Error'));

        // Mock prepareResponse function for internal server error
        commonHelpers.prepareResponse.mockResolvedValue(internalErrorResponse);

        // Call the promoteEvent function
        const result = await organizerEventService.promoteEvent(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
        expect(result).toHaveProperty('response');
    });
});


// unit test cases for deleteEvent function
describe('unit test cases for organizerEventService/deleteEvent', () => {

    it('handle success response', async () => {
        //mock decrypt function to decrypt event id
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock OrganizerEventModel.organizerEventDetails function to fetch event details 
        await OrganizerEventModel.organizerEventDetails.mockResolvedValue(eventDetails);

        // mock OrganizerEventModel.deleteEvents to successfully delete event 
        await OrganizerEventModel.deleteEvents.mockResolvedValue(true);

        // Mock commonHelpers.getResponseCode to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        // call deleteEvent function
        const result = await organizerEventService.deleteEvent(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');

    });

    it('handle bad request response', async () => {
        //mock decrypt function to decrypt event id
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock OrganizerEventModel.organizerEventDetails for event not exist
        await OrganizerEventModel.organizerEventDetails.mockResolvedValue(undefined);

        // mock OrganizerEventModel.deleteEvents to event deletion failed
        await OrganizerEventModel.deleteEvents.mockResolvedValue(false);

        // mock prepareResponse for bad request response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        // Call the deleteEvent function
        const result = await organizerEventService.deleteEvent(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(145);
        expect(result).toHaveProperty('response');
    });

    it('handle internal server error', async () => {
        // mock OrganizerEventModel.organizerEventDetails
        await OrganizerEventModel.organizerEventDetails.mockResolvedValue(new Error('Internal Server Error'));

        // mock OrganizerEventModel.deleteEvents to event deletion failed
        await OrganizerEventModel.deleteEvents.mockResolvedValue(new Error('Internal Server Error'));

        // Mock prepareResponse function for internal server error
        commonHelpers.prepareResponse.mockResolvedValue(internalErrorResponse);

        // Call the deleteEvent function
        const result = await organizerEventService.deleteEvent(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
        expect(result).toHaveProperty('response');
    });
});


// unit test cases for organizerEventDetails function
describe('unit test cases for organizerEventService/organizerEventDetails', () => {

    it('handle success response', async () => {

        // mock decrypt function to decrypt event id
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock OrganizerEventModel.organizerEventDetails function to fetch event details 
        await OrganizerEventModel.organizerEventDetails.mockResolvedValue(eventDetails);

        // mock encrypt function to encrypt event id
        commonHelpers.encrypt.mockResolvedValue('lejRej');

        // mock OrganizerEventModel.getEventTickets to get tickets  
        await OrganizerEventModel.getEventTickets.mockResolvedValue(eventTickets);

        let successResponseObj = {...successResponse};
        successResponseObj.response = eventDetails;

        // mock prepareResponse for success response
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        // call organizerEventDetails function
        const result = await organizerEventService.organizerEventDetails(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request response', async () => {
        // mock decrypt function to decrypt event id
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock OrganizerEventModel.organizerEventDetails function to fetch event details 
        await OrganizerEventModel.organizerEventDetails.mockResolvedValue(undefined);

        // mock prepareResponse for success response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        // call organizerEventDetails function
        const result = await organizerEventService.organizerEventDetails(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(145);
        expect(result).toHaveProperty('response');
    });

    it('handle internal server error response', async () => {
        // mock decrypt function to decrypt event id
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock OrganizerEventModel.organizerEventDetails function to fetch event details 
        await OrganizerEventModel.organizerEventDetails.mockRejectedValue(new Error('Internal Server Error'));

        // mock OrganizerEventModel.organizerEventDetails function to fetch event details 
        await OrganizerEventModel.getEventTickets.mockRejectedValue(new Error('Internal Server Error'));

        // mock prepareResponse for success response
        commonHelpers.prepareResponse.mockResolvedValue(internalErrorResponse);

        // call organizerEventDetails function
        const result = await organizerEventService.organizerEventDetails(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
        expect(result).toHaveProperty('response');
    });
});


// unit test cases for createDuplicateEvent function
describe('unit test cases for organizerEventService/createDuplicateEvent', () => {

    it('handle success response', async () => {
        //mock commonHelpers.decrypt function to decrypt function
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock OrganizerEventModel.organizerEventDetails function to fetch event details 
        await OrganizerEventModel.organizerEventDetails.mockResolvedValue(eventDetails);

        // mock prepareEventDataObject function
        commonHelpers.prepareEventDataObject.mockResolvedValue(eventDetails);

        // mock OrganizerEventModel.getEventTickets to get event tickets
        await OrganizerEventModel.getEventTickets.mockResolvedValue(eventTickets);

        // mock OrganizerEventModel.createEventWithTransaction to make duplicate event successfully
        await OrganizerEventModel.createEventWithTransaction.mockResolvedValue(true);

        // mock commonHelpers.prepareResponse for success response
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        // call createDuplicateEvent function
        const result = await organizerEventService.createDuplicateEvent(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request response', async () => {
        // mock decrypt function to decrypt event id
        commonHelpers.decrypt.mockResolvedValue(6);

        // mock OrganizerEventModel.createDuplicateEvent function to fetch event details 
        await OrganizerEventModel.organizerEventDetails.mockResolvedValue(undefined);

        badRequestResponseObj.code = 145;
        // mock prepareResponse for bad request response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        // call createDuplicateEvent function
        const result = await organizerEventService.createDuplicateEvent(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(145);
        expect(result).toHaveProperty('response');
    });

    it('handle internal server error response', async () => {
        // mock decrypt function to decrypt event id
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock OrganizerEventModel.organizerEventDetails function to generate internal server error 
        await OrganizerEventModel.organizerEventDetails.mockRejectedValue(new Error('Internal Server Error'));

        // mock OrganizerEventModel.organizerEventDetails function to generate internal server error 
        await OrganizerEventModel.getEventTickets.mockRejectedValue(new Error('Internal Server Error'));

        // mock OrganizerEventModel.createEventWithTransaction to generate internal server error
        await OrganizerEventModel.createEventWithTransaction.mockRejectedValue(new Error('Internal Server Error'));

        // mock prepareResponse for internal server error response
        commonHelpers.prepareResponse.mockResolvedValue(internalErrorResponse);

        // call organizerEventDetails function
        const result = await organizerEventService.createDuplicateEvent(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
        expect(result).toHaveProperty('response');
    });

});


// unit test cases for editTicketDetails function
describe('unit test cases for organizerEventService/editTicketDetails', () => {

    // success response for edit ticket
    it('handle success response for edit ticket', async () => {
        // mock commonHelpers.decrypt to decrypt id's
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock OrganizerEventModel.fetchSingleTicketDetails to fetch ticket details
        await OrganizerEventModel.fetchSingleTicketDetails.mockResolvedValue(eventTickets[0]);

        // mock OrganizerEventModel.updateTicketDetails to update ticket data successfully
        await OrganizerEventModel.updateTicketDetails.mockResolvedValue(true);

        // mock commonHelpers.prepareResponse for success response
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        // call editTicketDetails function
        const result = await organizerEventService.editTicketDetails(requestData, userData, params);

        // Verify the result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    // success response for add tickets
    it('handle success response for add ticket', async () => {
        // mock commonHelpers.decrypt to decrypt id's
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock OrganizerEventModel.addTicket function to add tickets successfully and get ticketID
        OrganizerEventModel.addTicket.mockResolvedValue(3);

        // mock commonHelpers.prepareResponse for success response
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        // call editTicketDetails function
        const result = await organizerEventService.editTicketDetails(requestData, userData, params);

        // Verify the result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    // bad request response for add tickets
    it('handle bad request response', async () => {
        // mock commonHelpers.decrypt to decrypt id's
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock OrganizerEventModel.fetchSingleTicketDetails to fetch ticket details
        await OrganizerEventModel.fetchSingleTicketDetails.mockResolvedValue(undefined);

        // mock OrganizerEventModel.updateTicketDetails to get failed response
        await OrganizerEventModel.updateTicketDetails.mockResolvedValue(false);

        badRequestResponseObj.code = 196;
        // mock commonHelpers.prepareResponse for bad response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        // call editTicketDetails function
        const result = await organizerEventService.editTicketDetails(requestData, userData, params);

        // Verify the result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(196);
        expect(result).toHaveProperty('response');
    });

    // internal server error response for add tickets
    it('handle internal server error response', async () => {
        // mock decrypt function to decrypt event id
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock OrganizerEventModel.editTicketDetails function to generate internal server error 
        await await OrganizerEventModel.fetchSingleTicketDetails(new Error('Internal Server Error'));

        // mock OrganizerEventModel.editTicketDetails function to generate internal server error 
        await OrganizerEventModel.updateTicketDetails.mockResolvedValue(new Error('Internal Server Error'));

        // mock prepareResponse for internal server error response
        commonHelpers.prepareResponse.mockResolvedValue(internalErrorResponse);

        // call editTicketDetails function
        const result = await organizerEventService.editTicketDetails(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
        expect(result).toHaveProperty('response');
    });
});


// unit test cases for changeTicketStatus function
describe('unit test cases for organizerEventService/changeTicketStatus', () => {

    // succcess response for changeTicketStatus
    it('handle success response', async () => {
        // mock commonHelpers.decrypt to decrypt eventID and ticketID
        commonHelpers.decrypt.mockResolvedValue(1);
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock fetchSingleTicketsDetails to get ticket data
        await OrganizerEventModel.fetchSingleTicketDetails.mockResolvedValue(eventTickets[0]);

        // mock updateTicketStatus to update ticket status successfully
        await OrganizerEventModel.updateTicketStatus.mockResolvedValue(true);

        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        // call changeTicketStatus function
        const result = await organizerEventService.changeTicketStatus(requestData, params, userData);

        // Verify the result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request response', async () => {
        // mock commonHelpers.decrypt to decrypt eventID and ticketID
        commonHelpers.decrypt.mockResolvedValue(1);
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock fetchSingleTicketsDetails to get ticket data
        await OrganizerEventModel.fetchSingleTicketDetails.mockResolvedValue(eventTickets[0]);

        // mock updateTicketStatus to update ticket status successfully
        await OrganizerEventModel.updateTicketStatus.mockResolvedValue(false);

        badRequestResponseObj.code = 197;
        // mock commonHelpers.prepareResponse for bad response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        // call changeTicketStatus function
        const result = await organizerEventService.changeTicketStatus(requestData, userData, params);

        // Verify the result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(197);
        expect(result).toHaveProperty('response');
    });

    it('handle internal server error response', async () => {
        // mock commonHelpers.decrypt to decrypt eventID and ticketID
        commonHelpers.decrypt.mockResolvedValue(1);
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock fetchSingleTicketsDetails to to generate internal server error
        await OrganizerEventModel.fetchSingleTicketDetails.mockRejectedValue(new Error('Internal Server Error'));

        // mock updateTicketStatus to to generate internal server error
        await OrganizerEventModel.updateTicketStatus.mockRejectedValue(new Error('Internal Server Error'));

        // mock prepareResponse for internal server error response
        commonHelpers.prepareResponse.mockResolvedValue(internalErrorResponse);

        // call changeTicketStatus function
        const result = await organizerEventService.changeTicketStatus(requestData, userData);

        // Verify the result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
        expect(result).toHaveProperty('response');
    })
});


// unit test cases for deleteTicket function
describe('unit test cases for organizerEventService/deleteTicket', () => {

    it('handle success response', async () => {
        // mock commonHelpers.decrypt in decrypt eventID and ticketID
        commonHelpers.decrypt.mockResolvedValue(1);
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock getEventTicketCount function to get ticket counts
        await OrganizerEventModel.getEventTicketCount.mockResolvedValue({ totalCount: 3 });

        // mock getEventTicketCount function to get tickets
        await OrganizerEventModel.fetchSingleTicketDetails.mockResolvedValue(eventTickets[0]);

        // mock deleteTickets function to delete successfully response
        await OrganizerEventModel.deleteTickets.mockResolvedValue(true);

        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        // call the deleteTicket method
        const result = await organizerEventService.deleteTicket(params, userData);

        // Verify the result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request response', async () => {
        // mock commonHelpers.decrypt in decrypt eventID and ticketID
        commonHelpers.decrypt.mockResolvedValue(1);
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock getEventTicketCount function to get ticket counts
        await OrganizerEventModel.getEventTicketCount.mockResolvedValue({ totalCount: 1 });

        badRequestResponseObj.code = 172
        // mock prepareResponse for bad request
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        // call deleteTicket function
        const result = await organizerEventService.deleteTicket(params, userData);

        // Verify the result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(172);
        expect(result).toHaveProperty('response');
    });

    it('handle internal server error response', async () => {
        // mock commonHelpers.decrypt in decrypt eventID and ticketID
        commonHelpers.decrypt.mockResolvedValue(1);
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock getEventTicketCount function to generate internal server error
        await OrganizerEventModel.getEventTicketCount.mockRejectedValue(new Error('Internal Server Error'));

        // mock fetchSingleTicketDetails function to generate internal server error
        await OrganizerEventModel.fetchSingleTicketDetails.mockRejectedValue(new Error('Internal Server Error'));

        // mock deleteTickets function to generate internal server error
        await OrganizerEventModel.deleteTickets.mockRejectedValue(new Error('Internal Server Error'));

        // mock prepareResponse for internal server error response
        commonHelpers.prepareResponse.mockResolvedValue(internalErrorResponse);

        // call deleteTicket function
        const result = await organizerEventService.deleteTicket(params, userData);

        // Verify the result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
        expect(result).toHaveProperty('response');
    });
});


// unit test cases for getEventDashboardDetails function
describe('unit test cases for organizerEventService/getEventDashboardDetails', () => {

    it('handle success response', async () => {
        // mock commonHelpers.decrypt function to get decrypt event id
        commonHelpers.decrypt.mockResolvedValue(1);

        await OrganizerEventModel.getEventDashboardDetails.mockResolvedValue([
            {
                event_id: 1,
                ticket_type: 'VIP',
                booked_count: 6,
                total_booking: 6,
                total_quantity: 40,
                view_count: 1,
                ticket_buyers: 3
            }
        ]);

        const responeData = {
            "event_id": "lejRej",
            "total_booking": 10,
            "total_quantity": 90,
            "total_view": 1,
            "ticket_buyers": 3,
            "tickets": [
                {
                    "ticket_type": "VIP",
                    "booked_count": 6
                }
            ]
        };

        let successResponseObj = {...successResponse};
        successResponseObj.respone = responeData;


        // mock  success response
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        // call getEventDashboardDetails function
        const result = await organizerEventService.getEventDashboardDetails(params, userData);

        // Verify the result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request response', async () => {
        // mock commonHelpers.decrypt function to get decrypt event id
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock getEventDashboardDetails function to get empty array
        await OrganizerEventModel.getEventDashboardDetails.mockResolvedValue([]);

        badRequestResponseObj.code = 145
        // mock prepareResponse function to get bad request response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        // call getEventDashboardDetails function
        const result = await organizerEventService.getEventDashboardDetails(params, userData);

        // Verify the result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(145);
        expect(result).toHaveProperty('response');
    });

    it('handle internal server error response', async () => {
        // mock commonHelpers.decrypt function to get decrypt event id
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock getEventDashboardDetails function to generate internal server error
        await OrganizerEventModel.getEventDashboardDetails.mockRejectedValue(new Error('Internal Server Error'));

        // mock prepareResponse function to get response for internal server error
        commonHelpers.prepareResponse.mockResolvedValue(internalErrorResponse);

        // call getEventDashboardDetails function
        const result = await organizerEventService.getEventDashboardDetails(params, userData);

        // Verify the result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
        expect(result).toHaveProperty('response');
    });

});


// unit test cases for fetchEventsTicketList function
describe('unit test cases for organizerEventService/fetchEventsTicketList', () => {
    const reqParams = { event_id: 'lejRej' }
    it('handle success response', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await OrganizerEventModel.fetchEventsSelectedColumn.mockResolvedValue({ currency_id: 1, event_type: 1 });
        await OrganizerEventModel.fetchEventsTicketList.mockResolvedValue([
            {
                "ticket_id": "lejRej",
                "ticket_type": "VIP",
                "ticket_price": 250,
                "booked_count": 0,
                "remaining_count": 50,
                "ticket_per_person_quantity": 5,
                "description": "VIP ticket includes front-row seating and backstage access."
            },
            {
                "ticket_id": "mbk5ez",
                "ticket_type": "Platinum",
                "ticket_price": 150,
                "booked_count": 0,
                "remaining_count": 100,
                "ticket_per_person_quantity": 10,
                "description": "Platinum ticket includes premium seating and a souvenir gift."
            }
        ]);

        const ticketList = commonHelpers.encryptObjectKey.mockResolvedValue([
            {
                "ticket_id": 1,
                "ticket_type": "VIP",
                "ticket_price": 250,
                "booked_count": 0,
                "remaining_count": 50,
                "ticket_per_person_quantity": 5,
                "description": "VIP ticket includes front-row seating and backstage access."
            },
            {
                "ticket_id": 2,
                "ticket_type": "Platinum",
                "ticket_price": 150,
                "booked_count": 0,
                "remaining_count": 100,
                "ticket_per_person_quantity": 10,
                "description": "Platinum ticket includes premium seating and a souvenir gift."
            }
        ]);

        let successResponseObj = {...successResponse}
        successResponseObj.response = await ticketList()
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await organizerEventService.fetchEventsTicketList(reqParams);
        // Verify the result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request response', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await OrganizerEventModel.fetchEventsSelectedColumn.mockResolvedValue(false);
        // badRequestResponseObj.code = 145
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await organizerEventService.fetchEventsTicketList(reqParams);
        // Verify the result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(145);
    });

    it('handle internal server error response', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await OrganizerEventModel.fetchEventsSelectedColumn.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalErrorResponse);

        const result = await organizerEventService.fetchEventsTicketList(reqParams);
        // Verify the result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});