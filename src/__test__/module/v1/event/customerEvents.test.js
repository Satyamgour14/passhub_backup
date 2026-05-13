import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";
import BaseModel from "~/models/BaseModel";


var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    encryptedId = JSON.parse(localStorage.getItem('encryptedId')),
    customerDetails = JSON.parse(localStorage.getItem('authUserData')).customerSignupDetails,
    eventFeedback = JSON.parse(localStorage.getItem('eventData')).eventFeedback,
    baseModelObj = new BaseModel();

const container = require('~/dependency'),
   commonHelpers = container.resolve("commonHelpers");

describe('Customer Events module test cases', () => {

    // create event API
    test('login with customer-user to set new token in headers', async () => {

        // set user account not deleted
        const userId = await commonHelpers.decrypt(encryptedId.customerId);      
        await baseModelObj.setUserAccountNotDeleted({user_id: userId});

        let data = { ...customerDetails },
            sendData = { 'email': data.email, 'password': data.password};

        const response = await request(app).post('/v1/customer/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.data).toHaveProperty('token');
        apiHeader['access-token'] = resBody.data.token;
    });


    // ------------------- Start Customer event details test cases --------------------------------------

    test('test endpoints /events/eventId when any header missing or entered wrong', async () => {
        var checkHeader = { ...apiHeader };
        checkHeader['api-key'] = '';
        const response = await request(app).get(`/v1/events/${encryptedId.eventId}`).set(checkHeader);

        expect(response.body.code).toBe(100);
    });

    test('test endpoints /events/eventId when invalid token', async () => {
        var checkHeader = { ...apiHeader }
        checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
        const response = await request(app).get(`/v1/events/${encryptedId.eventId}`).set(checkHeader);

        expect(response.body.code).toBe(104);
    });

    test('test endpoints /events/eventId when event_id is invalid', async () => {

        const response = await request(app).get(`/v1/events/${encryptedId.invalidEventId}`).set(apiHeader);

        expect(response.body.code).toBe(158);
    });

    test('test endpoints /events/eventId when customer event details displayed successfully', async () => {

        const response = await request(app).get(`/v1/events/${encryptedId.eventId}`).set(apiHeader);

        expect(response.body.code).toBe(200);
        expect(response.body.data).toHaveProperty("event_id");
        expect(response.body.data).toHaveProperty("event_name");
        expect(response.body.data).toHaveProperty("description");
        expect(response.body.data).toHaveProperty("start_date");
        expect(response.body.data).toHaveProperty("end_date");
        expect(response.body.data).toHaveProperty("start_at");
        expect(response.body.data).toHaveProperty("end_at");
        expect(response.body.data).toHaveProperty("address");
        expect(response.body.data).toHaveProperty("event_type");
        expect(response.body.data).toHaveProperty("min_price");
        expect(response.body.data).toHaveProperty("max_price");
        expect(response.body.data).toHaveProperty("favourite_status");
        expect(response.body.data).toHaveProperty("cover_image");
        expect(response.body.data).toHaveProperty("organizer_details")
        expect(response.body.data.organizer_details).toHaveProperty("organizer_id");
        expect(response.body.data.organizer_details).toHaveProperty("first_name");
        expect(response.body.data.organizer_details).toHaveProperty("last_name");
        expect(response.body.data.organizer_details).toHaveProperty("organization_name");
        expect(response.body.data.organizer_details).toHaveProperty("organizer_image");

    });
    // ------------------- End Customer event details test cases --------------------------------------

    // ------------------- Start event tickets test cases --------------------------------------

    test('test endpoints /events/eventId/tickets when any header missing or entered wrong', async () => {
        var checkHeader = { ...apiHeader };
        checkHeader['api-key'] = '';
        const response = await request(app).get(`/v1/events/${encryptedId.eventId}/tickets`).set(checkHeader);

        expect(response.body.code).toBe(100);
    });

    test('test endpoints /events/eventId/tickets when invalid token', async () => {
        var checkHeader = { ...apiHeader }
        checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
        const response = await request(app).get(`/v1/events/${encryptedId.eventId}/tickets`).set(checkHeader);

        expect(response.body.code).toBe(104);
    });

    test('test endpoints /events/eventId/tickets when event_id is invalid', async () => {

        const response = await request(app).get(`/v1/events/${encryptedId.invalidEventId}/tickets`).set(apiHeader);
        expect(response.body.code).toBe(158);
    });

     test('test endpoints /events/eventId/tickets when event tickets displayed successfully', async () => {

        const response = await request(app).get(`/v1/events/${encryptedId.eventId}/tickets`).set(apiHeader);

        expect(response.body.code).toBe(200);
        expect(response.body.data).toHaveProperty("event_tickets");
        expect(response.body.data.event_tickets[0]).toHaveProperty("ticket_id");
        expect(response.body.data.event_tickets[0]).toHaveProperty("ticket_type");
        expect(response.body.data.event_tickets[0]).toHaveProperty("ticket_price");
        expect(response.body.data.event_tickets[0]).toHaveProperty("booked_count");
        expect(response.body.data.event_tickets[0]).toHaveProperty("remaining_count");
        expect(response.body.data.event_tickets[0]).toHaveProperty("ticket_per_person_quantity");
        expect(response.body.data.event_tickets[0]).toHaveProperty("description");

    });
    // ------------------- End event tickets test cases --------------------------------------

    // ------------------- Start home events test cases --------------------------------------

    test('test endpoints /home when any header missing or entered wrong', async () => {
        var checkHeader = { ...apiHeader };
        checkHeader['api-key'] = '';
        const response = await request(app).get('/v1/home').set(checkHeader);

        expect(response.body.code).toBe(100);
    });

    test('test endpoints /home when invalid token', async () => {
        var checkHeader = { ...apiHeader }
        checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
        const response = await request(app).get('/v1/home').set(checkHeader);

        expect(response.body.code).toBe(104);
    });

    test('test endpoints /home when home events displayed successfully', async () => {
        const response = await request(app).get('/v1/home').set(apiHeader);

        expect(response.body.code).toBe(200);
        expect(response.body.data).toHaveProperty('nearby_events');
        expect(response.body.data.nearby_events).toHaveProperty('event_list');
        expect(response.body.data).toHaveProperty('based_on_your_view');
        expect(response.body.data.based_on_your_view).toHaveProperty('event_list');
    });

    // ------------------- End home events test cases --------------------------------------

    // ------------------- Start event feedback test cases --------------------------------------
   test('test endpoints /event-feedback when any header missing or entered wrong', async () => {
        var checkHeader = { ...apiHeader };
        checkHeader['api-key'] = '';
        const response = await request(app).post(`/v1/events/${encryptedId.eventId}/feedbacks`).set(checkHeader);
        expect(response.body.code).toBe(100);
    });


    test('test endpoints /event-feedback when provide invalid api key', async () => {
        var checkHeader = { ...apiHeader };
        checkHeader['api-key'] = checkHeader['api-key'] + 'asdf';
        const response = await request(app).post(`/v1/events/${encryptedId.eventId}/feedbacks`).set(checkHeader);
        expect(response.body.code).toBe(102);
    });


    test('test endpoints /event-feedback when not provide any parameter', async () => {
        const response = await request(app).post(`/v1/events/${encryptedId.eventId}/feedbacks`).set(apiHeader).send({});
        expect(response.body).toHaveProperty('message');
        expect(response.body).toHaveProperty('data');
    });


    test('test endpoints /event-feedback when event id not exist in db', async () => {
        const response = await request(app).post(`/v1/events/${encryptedId.idNotExistInDB}/feedbacks`).set(apiHeader).send(eventFeedback);
        expect(response.body.code).toBe(145);
        expect(response.body).toHaveProperty('data');
    });


    test('test endpoints /event-feedback when event feedback post successfully', async () => {
        const response = await request(app).post(`/v1/events/${encryptedId.eventId}/feedbacks`).set(apiHeader).send(eventFeedback);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });
    // ------------------- End event feedback test cases --------------------------------------

});