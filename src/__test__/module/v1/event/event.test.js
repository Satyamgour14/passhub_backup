import app from "~/index";
import request from 'supertest';
import path from "path";
import BaseModel from "~/models/BaseModel";
import { LocalStorage } from "node-localstorage";
import commonConstants from "~/constants/commonConstants";


const fs = require('fs'),
    container = require('~/dependency'),
    OrganizerEventModel = container.resolve("OrganizerEventModel"),
    commonHelpers = container.resolve("commonHelpers");

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    customerSignupDetails = JSON.parse(localStorage.getItem('authUserData')).customerSignupDetails,
    organizerDetails = JSON.parse(localStorage.getItem('authUserData')).organizerSignupDetails,
    eventData = JSON.parse(localStorage.getItem('eventData')),
    eventDetails = eventData.eventDetails,
    tickets = eventData.tickets,
    editTicketDetails = eventData.editTicketDetails,
    editEventDetails = eventData.editEventDetails,
    invalidTicket = eventData.invalidTicket,
    addTicketDetails = eventData.addTicketDetails,
    encryptedId = JSON.parse(localStorage.getItem('encryptedId')),
    baseModelObj = new BaseModel();

let tkt = JSON.stringify(tickets);

// get date before and after of current date day
var currentDate = new Date(); // Get the current date and time
let oneDay = commonConstants.ONE_DAY_IN_MILLISECONDS;
var oneDayBefore = new Date(currentDate.getTime() - oneDay); // Calculate one day before
var formattedDateBefore = oneDayBefore.toISOString().split('T')[0]; // Format as YYYY-MM-DD

var oneDayAfter = new Date(currentDate.getTime() + oneDay); // Calculate one day after
var formattedDateAfter = oneDayAfter.toISOString().split('T')[0]; // Format as YYYY-MM-DD

var twoDayAfter = new Date(currentDate.getTime() + (oneDay * 2)); // Calculate two day after
var formattedDateAfterTwoDay = twoDayAfter.toISOString().split('T')[0]; // Format as YYYY-MM-DD

describe('Event module test cases', () => {
    let draftEventId, upcomingEventId;

    // create event API
    test('login with customer-user to set new token in headers', async () => {
        let sendData = {
            email: customerSignupDetails.email,
            password: customerSignupDetails.password
        };
        const response = await request(app).post('/v1/customer/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('token');
        apiHeader['access-token'] = resBody.data.token;
    });

    test('test endpoint /create-event when enter correct event data but user is customer', async () => {
        const event = { ...eventDetails };
        event.tickets = tkt

        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/v1/organizer/events')
            .set(apiHeader)
            .field(event)
            .attach('cover_image', imageBuffer, 'test_image.png'),

            resBody = response.body;
        expect(resBody.code).toBe(121);
    });

    test('login with organizer-user to set new token in headers', async () => {
        let data = { ...organizerDetails },
            sendData = { 'email': data.email, 'password': data.password };

        const response = await request(app).post('/v1/organizer/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('token');
        apiHeader['access-token'] = resBody.data.token;
    });

    test('test endpoint /create-event when any header missing or entered wrong', async () => {
        const response = await request(app).post('/v1/organizer/events').set({}),
            resBody = response.body;
        expect(resBody.code).toBe(100);
        expect(resBody).toHaveProperty('errors');
    });

    test('test endpoint /create-event when user access token is empty', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader['access-token'] = '';
        const response = await request(app).post('/v1/organizer/events').set(checkHeader),
            resBody = response.body;
        expect(resBody.code).toBe(103);
    });

    test('test endpoint /create-event when header is correct but request data empty', async () => {
        const reqData = {};
        const response = await request(app).post('/v1/organizer/events').set(apiHeader).send(reqData),
            resBody = response.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /create-event when user not select cover image', async () => {
        const event = { ...eventDetails };
        event.tickets = { ...tickets }

        const response = await request(app).post('/v1/organizer/events').set(apiHeader).send(event),
            resBody = response.body;
        expect(resBody.code).toBe(126);
    });

    test('test endpoint /create-event when user upload large size image (grater than 10mb)', async () => {
        const event = { ...eventDetails };
        event.tickets = tkt;
        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image2.jpeg'));
        const response = await request(app).post('/v1/organizer/events')
            .set(apiHeader)
            .field(event)
            .attach('cover_image', imageBuffer, 'test_image2.jpeg'),
            resBody = response.body;
        expect(resBody.code).toBe(118);
    });

    test('test endpoint /create-event when event start date less than current date', async () => {
        const event = { ...eventDetails };
        event.start_date = formattedDateBefore
        event.tickets = tkt;

        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/v1/organizer/events')
            .set(apiHeader)
            .field(event)
            .attach('cover_image', imageBuffer, 'test_image.png'),
            resBody = response.body;
        expect(resBody.code).toBe(136);
    });

    test('test endpoint /create-event when event end date less than start date', async () => {
        const event = { ...eventDetails };
        event.start_date = formattedDateAfterTwoDay;
        event.end_date = formattedDateAfter;
        event.tickets = tkt;

        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/v1/organizer/events')
            .set(apiHeader)
            .field(event)
            .attach('cover_image', imageBuffer, 'test_image.png'),
            resBody = response.body;

        expect(resBody.code).toBe(137);
    });

    test('test endpoint /create-event when select invalid file type', async () => {
        const event = { ...eventDetails };
        event.tickets = tkt;

        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.pdf'));
        const response = await request(app).post('/v1/organizer/events')
            .set(apiHeader)
            .field(event)
            .attach('cover_image', imageBuffer, 'test_image.pdf'),

            resBody = response.body;
        expect(resBody.code).toBe(119);
    });

    test('test endpoint /create-event when event end time less than start time', async () => {
        const event = { ...eventDetails };
        event.end_date = event.start_date;
        event.start_at = '15:00:00';
        event.end_at = '10:30:00';
        event.tickets = tkt;

        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/v1/organizer/events')
            .set(apiHeader)
            .field(event)
            .attach('cover_image', imageBuffer, 'test_image.png'),
            resBody = response.body;
        expect(resBody.code).toBe(138);
    });

    test('test endpoint /create-event when enter invalid event type', async () => {
        const event = { ...eventDetails };
        event.event_type = 5 //0:free, 1:paid 
        event.tickets = tkt;

        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/v1/organizer/events')
            .set(apiHeader)
            .field(event)
            .attach('cover_image', imageBuffer, 'test_image.png'),

            resBody = response.body;
        expect(resBody.message).toBe('Please select valid event type.');
    });

    test('test endpoint /create-event when enter invalid ticket data(key name missing)', async () => {
        const event = { ...eventDetails };
        event.tickets = JSON.stringify(invalidTicket);

        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/v1/organizer/events')
            .set(apiHeader)
            .field(event)
            .attach('cover_image', imageBuffer, 'test_image.png'),
            resBody = response.body;
        expect(resBody.code).toBe(129);
    });

    test('test endpoint /create-event when enter invalid ticket price (negative number)', async () => {
        const event = { ...eventDetails };
        event.tickets = JSON.stringify([{ "ticket_type": "VIP", "price": "-100", "ticket_description": "VIP ticket includes front-row seating and backstage access.", "quantity": "50", "max_ticket_per_person": "60" }])

        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/v1/organizer/events')
            .set(apiHeader)
            .field(event)
            .attach('cover_image', imageBuffer, 'test_image.png'),

            resBody = response.body;
        expect(resBody.code).toBe(131);
    });

    test('test endpoint /create-event when enter invalid per person ticket purchase max quantity', async () => {
        const event = { ...eventDetails };
        event.tickets = JSON.stringify([{ "ticket_type": "VIP", "price": "100", "ticket_description": "VIP ticket includes front-row seating and backstage access.", "quantity": "50", "max_ticket_per_person": "60" }])

        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/v1/organizer/events')
            .set(apiHeader)
            .field(event)
            .attach('cover_image', imageBuffer, 'test_image.png'),

            resBody = response.body;
        expect(resBody.code).toBe(135);
    });

    test('test endpoint /create-event when publish event created successfully', async () => {
        const event = { ...eventDetails };
        event.tickets = tkt

        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/v1/organizer/events')
            .set(apiHeader)
            .field(event)
            .attach('cover_image', imageBuffer, 'test_image.png'),

            resBody = response.body;
        expect(resBody.code).toBe(200);
    });

    test('test endpoint /create-event when successfully created a draft event', async () => {
        const event = { ...eventDetails };
        event.event_name = "new draft event"
        event.status = commonConstants.EVENT.STATUS.DRAFT;
        event.event_type = commonConstants.EVENT.TYPE.FREE;
        event.tickets = tkt

        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).post('/v1/organizer/events')
            .set(apiHeader)
            .field(event)
            .attach('cover_image', imageBuffer, 'test_image.png'),
            resBody = response.body;
        expect(resBody.code).toBe(200);
    });


    // event list API
    test('test endpoint /organizer-event-list when header is missing', async () => {
        const response = await request(app).get('/v1/organizer/events?page_no=0&fetchEventType=1').set({}),
            resBody = response.body;
        expect(resBody.code).toBe(100);
        expect(resBody).toHaveProperty('errors');
    });

    test('test endpoint /organizer-event-list when provide empty access token', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader["access-token"] = '';
        const response = await request(app).get('/v1/organizer/events?page_no=0&fetchEventType=1').set(checkHeader),
            resBody = response.body;
        expect(resBody.code).toBe(103);
    });

    test('test endpoint /organizer-event-list when provide invalid access token', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader["access-token"] = checkHeader["access-token"] + 'wrongToken';
        const response = await request(app).get('/v1/organizer/events?page_no=0&fetchEventType=1').set(checkHeader),
            resBody = response.body;
        expect(resBody.code).toBe(104);
    });

    test('test endpoint /organizer-event-list Getting upcomig event list', async () => {
        const fetchEventType = commonConstants.EVENT.TYPE.UPCOMING;
        const response = await request(app).get(`/v1/organizer/events?page_no=0&fetchEventType=${fetchEventType}&search=`).set(apiHeader),

            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('eventList');

        upcomingEventId = resBody.data.eventList[0].event_id;
    });

    test('test endpoint /organizer-event-list Getting past event list', async () => {
        const fetchEventType = commonConstants.EVENT.TYPE.PAST;
        const response = await request(app).get(`/v1/organizer/events?page_no=0&fetchEventType=${fetchEventType}&search=`).set(apiHeader),

            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('eventList');
    });

    test('test endpoint /organizer-event-list Getting draft event list', async () => {
        const fetchEventType = commonConstants.EVENT.STATUS.DRAFT;
        const response = await request(app).get(`/v1/organizer/events?page_no=0&fetchEventType=${fetchEventType}&search=`).set(apiHeader),

            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('eventList');
        // hold draft event id (encrypted)
        draftEventId = resBody.data.eventList[0].event_id;
    });


    // get event details API
    test('test endpoint /get-event-details when header is missing', async () => {
        const response = await request(app).get(`/v1/organizer/events/${draftEventId}`).set({}),
            resBody = response.body;
        expect(resBody.code).toBe(100);
    });

    test('test endpoint /get-event-details when provide empty access token', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader["access-token"] = '';
        const response = await request(app).get(`/v1/organizer/events/${draftEventId}`).set(checkHeader),
            resBody = response.body;
        expect(resBody.code).toBe(103);
    });

    test('test endpoint /get-event-details when provide invalid access token', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader["access-token"] = checkHeader["access-token"] + 'wrongToken';
        const response = await request(app).get(`/v1/organizer/events/${draftEventId}`).set(checkHeader),
            resBody = response.body;
        expect(resBody.code).toBe(104);
    });

    test('test endpoint /get-event-details when enter wrong event id', async () => {
        const response = await request(app).get(`/v1/organizer/events/${draftEventId}wrong`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(145);
    });

    test('test endpoint /get-event-details when event details fetch successfully', async () => {
        const response = await request(app).get(`/v1/organizer/events/${draftEventId}`).set(apiHeader),
            resBody = response.body;

        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('cover_image');
        expect(resBody.data).toHaveProperty('event_name');
        expect(resBody.data).toHaveProperty('description');
        expect(resBody.data).toHaveProperty('address');
        expect(resBody.data).toHaveProperty('latitude');
        expect(resBody.data).toHaveProperty('longitude');
        expect(resBody.data).toHaveProperty('start_at');
        expect(resBody.data).toHaveProperty('end_at');
        expect(resBody.data).toHaveProperty('start_date');
        expect(resBody.data).toHaveProperty('end_date');
        expect(resBody.data).toHaveProperty('event_id');
        expect(resBody.data).toHaveProperty('fund_released');
        expect(resBody.data).toHaveProperty('min_price');
        expect(resBody.data).toHaveProperty('created_by_name');
        expect(resBody.data).toHaveProperty('remaining_count');
        expect(resBody.data).toHaveProperty('total_amount');
        expect(resBody.data).toHaveProperty('tickets');
        expect(resBody.data).toHaveProperty('currency_id');
        expect(resBody.data).toHaveProperty('time_zone');
    });


    //edit event API
    test('test endpoint /edit-event-details when any header missing or entered wrong', async () => {

        const response = await request(app).put(`/v1/organizer/events/${draftEventId}`).set({}),
            resBody = response.body;
        expect(resBody.code).toBe(100);
    });

    test('test endpoint /edit-event-details when provide empty access token', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader["access-token"] = "";
        const response = await request(app).put(`/v1/organizer/events/${draftEventId}`).set(checkHeader),
            resBody = response.body;
        expect(resBody.code).toBe(103);
    });

    test('test endpoint /edit-event-details when provide invalid access token', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader["access-token"] = checkHeader["access-token"] + "wrong";
        const response = await request(app).put(`/v1/organizer/events/${draftEventId}`).set(checkHeader),
            resBody = response.body;
        expect(resBody.code).toBe(104);
    });

    test('test endpoint /edit-event-details when provided empty request body', async () => {
        const response = await request(app).put(`/v1/organizer/events/${draftEventId}`).set(apiHeader).send({}),
            resBody = response.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /edit-event-details when event start date less than current date', async () => {
        let sendData = { ...editEventDetails };
        sendData.start_date = '2023-11-29';
        const response = await request(app).put(`/v1/organizer/events/${draftEventId}`).set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(136);
    });

    test('test endpoint /edit-event-details when event end date less than start date', async () => {
        let sendData = { ...editEventDetails };
        sendData.start_date = formattedDateAfterTwoDay;
        sendData.end_date = formattedDateAfter;

        const response = await request(app).put(`/v1/organizer/events/${draftEventId}`).set(apiHeader).send(sendData),
            resBody = response.body;

        expect(resBody.code).toBe(137);
    });

    test('test endpoint /edit-event-details when event end time less than start time', async () => {
        const sendData = { ...editEventDetails };
        sendData.end_date = sendData.start_date;
        sendData.start_at = '15:00:00';
        sendData.end_at = '10:30:00';
        const response = await request(app).put(`/v1/organizer/events/${draftEventId}`).set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(138);
    });

    test('test endpoint /edit-event-details when update success without change cover image', async () => {
        const sendData = { ...editEventDetails };
        const response = await request(app).put(`/v1/organizer/events/${draftEventId}`).set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
    });

    test('test endpoint /edit-event-details when upload large size image (grater than 10mb)', async () => {
        const sendData = { ...editEventDetails };
        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image2.jpeg'));
        const response = await request(app).put(`/v1/organizer/events/${draftEventId}`)
            .set(apiHeader)
            .field(sendData)
            .attach('cover_image', imageBuffer, 'test_image2.jpeg'),

            resBody = response.body;
        expect(resBody.code).toBe(118);
    });

    test('test endpoint /edit-event-details when update success with change cover image', async () => {
        const sendData = { ...editEventDetails };
        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
        const response = await request(app).put(`/v1/organizer/events/${draftEventId}`)
            .set(apiHeader)
            .field(sendData)
            .attach('cover_image', imageBuffer, 'test_image.png'),

            resBody = response.body;
        expect(resBody.code).toBe(200);
    });


    // promote event API
    test('test endpoint /promote-event when header is missing or entered wrong', async () => {
        const response = await request(app).put(`/v1/organizer/events/${draftEventId}/promote`).set({}),
            resBody = response.body;
        expect(resBody.code).toBe(100);
    });

    test('test endpoint /promote-event when user access token is empty', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader["access-token"] = "";
        const response = await request(app).put(`/v1/organizer/events/${draftEventId}/promote`).set(checkHeader),
            resBody = response.body;
        expect(resBody.code).toBe(103);
    });

    test('test endpoint /promote-event when enter wrong event id', async () => {
        const response = await request(app).put(`/v1/organizer/events/${encryptedId.idNotExistInDB}/promote`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(145);
    });

    test('test endpoint /promote-event when enter correct event id and successfully promoted', async () => {
        const response = await request(app).put(`/v1/organizer/events/${draftEventId}/promote`).set(apiHeader).send({ 'event_id': draftEventId }),
            resBody = response.body;
        expect(resBody.code).toBe(200);
    });

    test('test endpoint /promote-event when event already promoted', async () => {
        const response = await request(app).put(`/v1/organizer/events/${draftEventId}/promote`).set(apiHeader).send({ 'event_id': draftEventId }),
            resBody = response.body;
        expect(resBody.code).toBe(143);
        let decryptEventId = await commonHelpers.decrypt(draftEventId);
        let decryptOrganizationId = await commonHelpers.decrypt(encryptedId.organizationId)

        // make it draft again
        let updateData = { 'eventId': decryptEventId, 'organizationId': decryptOrganizationId, 'status': commonConstants.EVENT.STATUS.DRAFT }
        await OrganizerEventModel.updateEventStatus(updateData);
    });

    test('test endpoint /promote-event when event start date expired', async () => {
        //  Decrypt the event ID
        let decryptEventId = await commonHelpers.decrypt(draftEventId);

        // Set event date to be older than the current date
        let updateDate = { 'startDate': formattedDateBefore, 'endDate': formattedDateBefore, 'whereEventId': decryptEventId };
        await baseModelObj.changeEventDate(updateDate);

        const sendData = { 'event_id': draftEventId },
            response = await request(app)
                .put(`/v1/organizer/events/${draftEventId}/promote`)
                .set(apiHeader)
                .send(sendData),

            resBody = response.body;
        expect(resBody.code).toBe(144);

        // Reset the event date to a future date for further tests
        updateDate = { 'startDate': formattedDateAfter, 'endDate': formattedDateAfter, 'whereEventId': decryptEventId };
        await baseModelObj.changeEventDate(updateDate);
    });


    // delete event API
    test('test endpoint /delete-event when header is missing or entered wrong', async () => {
        const response = await request(app).delete(`/v1/organizer/events/${draftEventId}`).set({}),
            resBody = response.body;
        expect(resBody.code).toBe(100);
    });

    test('test endpoint /delete-event when provide wrong api key', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader["api-key"] = checkHeader["api-key"] + "wrong";
        const response = await request(app).delete(`/v1/organizer/events/${draftEventId}`).set(checkHeader),
            resBody = response.body;
        expect(resBody.code).toBe(102);
    });

    test('test endpoint /delete-event when enter wrong event id', async () => {
        const response = await request(app).delete(`/v1/organizer/events/${draftEventId}W`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(145);
    });

    test('test endpoint /delete-event when delete successfully', async () => {
        const response = await request(app).delete(`/v1/organizer/events/${draftEventId}`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(200);
    });

    test('test endpoint /delete-event when event already deleted', async () => {
        const response = await request(app).delete(`/v1/organizer/events/${draftEventId}`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(147);
    });


    // create event clone
    test('test endpoint /clone-event when header is missing', async () => {
        const response = await request(app).post(`/v1/organizer/events/${draftEventId}/clone`).set({}),
            resBody = response.body;
        expect(resBody.code).toBe(100);
        expect(resBody).toHaveProperty('errors');
    });

    test('test endpoint /clone-event when provide wrong api key', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader["api-key"] = checkHeader["api-key"] + "wrong";
        const response = await request(app).post(`/v1/organizer/events/${draftEventId}/clone`).set(checkHeader),
            resBody = response.body;
        expect(resBody.code).toBe(102);
    });

    test('test endpoint /clone-event when entered event id not exist', async () => {
        const response = await request(app).post(`/v1/organizer/events/${encryptedId.idNotExistInDB}/clone`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(145);
    });

    test('test endpoint /clone-event when clone successfully created', async () => {
        const response = await request(app).post(`/v1/organizer/events/${draftEventId}/clone`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(200);
    });


    test('test endpoint /promote-event promot this free event for booking module', async () => {
        const response = await request(app).put(`/v1/organizer/events/${encryptedId.three}/promote`).set(apiHeader).send({ 'event_id': encryptedId.three }),
            resBody = response.body;
        expect(resBody.code).toBe(200);
    });

    // edit ticket details
    test('test endpoint /edit-ticket-details when header is missing', async () => {
        const response = await request(app).put(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.ticketId}`).set({}),
            resBody = response.body;
        expect(resBody.code).toBe(100);
        expect(resBody).toHaveProperty('errors');
    });

    test('test endpoint /edit-ticket-details when user access token is empty', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader['access-token'] = '';
        const response = await request(app).put(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.ticketId}`).set(checkHeader),
            resBody = response.body;
        expect(resBody.code).toBe(103);
    });

    test('test endpoint /edit-ticket-details when not provide any parameter', async () => {
        const response = await request(app).put(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.ticketId}`).set(apiHeader).send({}),
            resBody = response.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /edit-ticket-details when ticketId not belong to eventId', async () => {
        const response = await request(app).put(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.idNotExistInDB}`).set(apiHeader).send(editTicketDetails),
            resBody = response.body;
        expect(resBody.code).toBe(152);
    });

    test('test endpoint /edit-ticket-details when max ticket per person quantity grater or equal to total quantity', async () => {
        let sendData = { ...editTicketDetails };
        sendData.max_ticket_per_person = sendData.quantity;
        const response = await request(app).put(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.eventId}`).set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(135);
    });

    test('test endpoint /edit-ticket-details when entered negative price value', async () => {
        let sendData = { ...editTicketDetails };
        sendData.price = (- sendData.price);
        const response = await request(app).put(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.eventId}`).set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(131);
    });

    test('test endpoint /edit-ticket-details when ticket details updated successfully', async () => {
        const response = await request(app).put(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.eventId}`).set(apiHeader).send(editTicketDetails),
            resBody = response.body;
        expect(resBody.code).toBe(200);
    });


    // change ticket availablity status
    test('test endpoint /change-ticket-status when header is missing', async () => {
        const response = await request(app).put(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.ticketId}/ticketStatus`).set({}),
            resBody = response.body;
        expect(resBody.code).toBe(100);
        expect(resBody).toHaveProperty('errors');
    });

    test('test endpoint /change-ticket-status when user access token is empty', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader['access-token'] = '';
        const response = await request(app).put(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.ticketId}/ticketStatus`).set(checkHeader),
            resBody = response.body;
        expect(resBody.code).toBe(103);
    });

    test('test endpoint /change-ticket-status when not provide any parameter', async () => {
        const response = await request(app).put(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.ticketId}/ticketStatus`).set(apiHeader).send({}),
            resBody = response.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /change-ticket-status when ticketId not belong to eventId', async () => {
        let sendData = { 'status': commonConstants.TICKET.STATUS.AVAILABLE };
        const response = await request(app).put(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.idNotExistInDB}/ticketStatus`).set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(152);
    });

    test('test endpoint /change-ticket-status when entered invalid ticket status', async () => {
        let sendData = { 'status': 2 };
        const response = await request(app).put(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.ticketId}/ticketStatus`).set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /change-ticket-status when entered invalid ticket status', async () => {
        let sendData = { 'status': commonConstants.TICKET.STATUS.AVAILABLE };
        const response = await request(app).put(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.ticketId}/ticketStatus`).set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
    });


    // delete tickets
    test('test endpoint /delete-tickets when header is missing', async () => {
        const response = await request(app).delete(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.ticketId}`).set({});
        const resBody = response.body;
        expect(resBody.code).toBe(100);
        expect(resBody).toHaveProperty('errors');
    });

    test('test endpoint /delete-tickets when user access token is empty', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader['access-token'] = '';
        const response = await request(app).delete(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.ticketId}`).set(checkHeader);
        const resBody = response.body;
        expect(resBody.code).toBe(103);
    });

    test('test endpoint /delete-tickets when ticketId not belong to eventId', async () => {
        const response = await request(app).delete(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.ticketIdNotExist}`).set(apiHeader);
        const resBody = response.body;
        expect(resBody.code).toBe(152);
    });

    /*
        this test case will be implemented after the completion of the booking module.
    
        test('test endpoint /delete-tickets when ticket purchased by the user', async () => {
            const response = await request(app).delete(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.ticketId}`).set(apiHeader);
            const resBody = response.body;
            expect(resBody.code).toBe(174);
        });
    */

    test('test endpoint /delete-tickets when ticket delete successfully', async () => {
        const response = await request(app).delete(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.ticketId}`).set(apiHeader);
        const resBody = response.body;
        expect(resBody.code).toBe(200);
    });

    test('test endpoint /delete-tickets when only one ticket left for the event', async () => {
        const response = await request(app).delete(`/v1/organizer/events/${encryptedId.eventId}/ticket/${encryptedId.ticketIdTwo}`).set(apiHeader);
        const resBody = response.body;
        expect(resBody.code).toBe(172);
    });


    // get event dashboard
    test('test endpoint /get-event-dashboard when header is missing', async () => {
        const response = await request(app).get(`/v1/organizer/events/${encryptedId.eventId}/dashboard`).set({});
        const resBody = response.body;
        expect(resBody.code).toBe(100);
        expect(resBody).toHaveProperty('errors');
    });

    test('test endpoint /get-event-dashboard when user access token is empty', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader['access-token'] = '';
        const response = await request(app).get(`/v1/organizer/events/${encryptedId.eventId}/dashboard`).set(checkHeader);
        const resBody = response.body;
        expect(resBody.code).toBe(103);
    });

    test('test endpoint /get-event-dashboard when event id not exist', async () => {
        const response = await request(app).get(`/v1/organizer/events/${encryptedId.idNotExistInDB}/dashboard`).set(apiHeader);
        const resBody = response.body;
        expect(resBody.code).toBe(145);
    });

    test('test endpoint /get-event-dashboard when event dashboard details fetch successfully', async () => {
        const response = await request(app).get(`/v1/organizer/events/${encryptedId.eventId}/dashboard`).set(apiHeader);
        const resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody).toHaveProperty('data');
        expect(resBody.data).toHaveProperty('event_id');
        expect(resBody.data).toHaveProperty('total_booking');
        expect(resBody.data).toHaveProperty('total_quantity');
        expect(resBody.data).toHaveProperty('total_view');
        expect(resBody.data).toHaveProperty('ticket_buyers');
        expect(resBody.data).toHaveProperty('tickets');
    });


    // add new ticket
    test('test endpoint /add-ticket when header is missing', async () => {
        const response = await request(app).post(`/v1/organizer/events/${encryptedId.eventId}/ticket`).set({});
        const resBody = response.body;
        expect(resBody.code).toBe(100);
        expect(resBody).toHaveProperty('errors')
    });

    test('test endpoint /add-ticket when user access token is empty', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader['access-token'] = '';
        const response = await request(app).post(`/v1/organizer/events/${encryptedId.eventId}/ticket`).set(checkHeader);
        const resBody = response.body;
        expect(resBody.code).toBe(103);
    });

    test('test endpoint /add-ticket when not provide any parameter', async () => {
        const response = await request(app).post(`/v1/organizer/events/${encryptedId.eventId}/ticket`).set(apiHeader).send({});
        const resBody = response.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /add-ticket when eventId not exist', async () => {
        const response = await request(app).post(`/v1/organizer/events/${encryptedId.idNotExistInDB}/ticket`).set(apiHeader).send(addTicketDetails);
        const resBody = response.body;
        expect(resBody.code).toBe(145);
    });

    test('test endpoint /add-ticket when max ticket per person quantity grater or equal to total quantity', async () => {
        let sendData = { ...addTicketDetails };
        sendData.max_ticket_per_person = sendData.quantity;
        const response = await request(app).post(`/v1/organizer/events/${encryptedId.eventId}/ticket`).set(apiHeader).send(sendData);
        const resBody = response.body;
        expect(resBody.code).toBe(135);
    });

    test('test endpoint /add-ticket when enter invalid ticket price', async () => {
        let sendData = { ...addTicketDetails };
        sendData.price = - sendData.price; //make ticket price value negative
        const response = await request(app).post(`/v1/organizer/events/${encryptedId.eventId}/ticket`).set(apiHeader).send(sendData);
        const resBody = response.body;
        expect(resBody.code).toBe(131);
    });

    test('test endpoint /add-ticket when enter invalid ticket quantity', async () => {
        let sendData = { ...addTicketDetails };
        sendData.quantity = - sendData.quantity; //make ticket quantity value negative
        const response = await request(app).post(`/v1/organizer/events/${encryptedId.eventId}/ticket`).set(apiHeader).send(sendData);
        const resBody = response.body;
        expect(resBody.code).toBe(133);
    });

    test('test endpoint /add-ticket when ticket added successfully', async () => {
        const response = await request(app).post(`/v1/organizer/events/${encryptedId.eventId}/ticket`).set(apiHeader).send(addTicketDetails);
        const resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody).toHaveProperty('data');
    });


    // Other test cases 
    test('login with customer-user to set new token in headers', async () => {
        let data = { ...customerSignupDetails },
            sendData = { 'email': data.email, 'password': data.password, 'user_type': data.user_type };

        const response = await request(app).post('/v1/customer/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('token');
        apiHeader['access-token'] = resBody.data.token;
    });

    test('test endpoint /organizer-event-details when other user try to fetch event details', async () => {
        const response = await request(app).get(`/v1/organizer/events/${draftEventId}`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(121);
    });

    test('test endpoint /edit-event-details when provided event id does not belong to the logged in user', async () => {
        let sendData = { ...editEventDetails };

        const response = await request(app).put(`/v1/organizer/events/${draftEventId}`).set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(121);
    });

    test('test endpoint /clone-event when other user try to create clone', async () => {
        const response = await request(app).post(`/v1/organizer/events/${draftEventId}/clone`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(121);
    });

    //scanner ticket list
    test('login with scanner-login API to create a token to access scanner-api', async () => {
        let data = { ...organizerDetails },
            sendData = { 'email': data.email, 'password': data.password };
        const response = await request(app).post(`/v1/scanner/login`).set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('token');
        apiHeader['access-token'] = resBody.data.token;
    });

    test('test endpoint /scanner-ticket-list when provided event id not exist', async () => {
        const response = await request(app).get(`/v1/organizer/events/${encryptedId.idNotExistInDB}/tickets`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(145);
    });

    test('test endpoint /scanner-ticket-list when ticket list fetch successfully', async () => {
        const response = await request(app).get(`/v1/organizer/events/${encryptedId.eventId}/tickets`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody).toHaveProperty('data');
        expect(resBody.data).toHaveProperty('currency_id');
        expect(resBody.data).toHaveProperty('event_type');
        expect(resBody.data).toHaveProperty('event_tickets');
        expect(resBody.data.event_tickets[0]).toHaveProperty('ticket_id');
        expect(resBody.data.event_tickets[0]).toHaveProperty('ticket_type');
        expect(resBody.data.event_tickets[0]).toHaveProperty('ticket_price');
        expect(resBody.data.event_tickets[0]).toHaveProperty('booked_count');
        expect(resBody.data.event_tickets[0]).toHaveProperty('remaining_count');
        expect(resBody.data.event_tickets[0]).toHaveProperty('ticket_per_person_quantity');
        expect(resBody.data.event_tickets[0]).toHaveProperty('description');
    });
});