import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";
import commonConstants from "~/constants/commonConstants";

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    scannerDetails = JSON.parse(localStorage.getItem('authUserData')).scannerDetails;

describe('scanner event module test cases', () => {

    // logged in with scanner and set access-token
    test("login with scanner-user to set new token in headers", async () => {
        const data = { ...scannerDetails },
            sendData = { 'email': data.email, 'password': data.password };

        const response = await request(app).post('/v1/scanner/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('token');
        apiHeader['access-token'] = resBody.data.token;
    });


    // event list API
    test('test endpoint /scanner-event-list when header is missing', async () => {
        const response = await request(app).get('/v1/scanner/events?page_no=0&fetchEventType=1').set({}),
            resBody = response.body;
        expect(resBody.code).toBe(100);
        expect(resBody).toHaveProperty('errors');
    });

    test('test endpoint /scanner-event-list when provide empty access token', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader["access-token"] = '';
        const response = await request(app).get('/v1/scanner/events?page_no=0&fetchEventType=1').set(checkHeader),
            resBody = response.body;
        expect(resBody.code).toBe(103);
    });

    test('test endpoint /scanner-event-list when provide invalid access token', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader["access-token"] = checkHeader["access-token"] + 'wrongToken';
        const response = await request(app).get('/v1/scanner/events?page_no=0&fetchEventType=1').set(checkHeader),
            resBody = response.body;
        expect(resBody.code).toBe(104);
    });

    test('test endpoint /scanner-event-list when not provide any params', async () => {
        const response = await request(app).get(`/v1/scanner/events?`).set(apiHeader),
            resBody = response.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /scanner-event-list Getting upcomig event list', async () => {
        const fetchEventType = commonConstants.EVENT.TYPE.UPCOMING;
        const response = await request(app).get(`/v1/scanner/events?page_no=0&fetchEventType=${fetchEventType}&search=`).set(apiHeader),

            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('eventList');
        expect(resBody.data.eventList[0]).toHaveProperty('event_id');
        expect(resBody.data.eventList[0]).toHaveProperty('event_name');
        expect(resBody.data.eventList[0]).toHaveProperty('address');
        expect(resBody.data.eventList[0]).toHaveProperty('latitude');
        expect(resBody.data.eventList[0]).toHaveProperty('longitude');
        expect(resBody.data.eventList[0]).toHaveProperty('isSold');
        expect(resBody.data.eventList[0]).toHaveProperty('event_type');
        expect(resBody.data.eventList[0]).toHaveProperty('cover_image');
        expect(resBody.data.eventList[0]).toHaveProperty('time_zone');
        expect(resBody.data.eventList[0]).toHaveProperty('start_at');
        expect(resBody.data.eventList[0]).toHaveProperty('end_at');
        expect(resBody.data.eventList[0]).toHaveProperty('start_date');
        expect(resBody.data.eventList[0]).toHaveProperty('end_date');
        expect(resBody.data.eventList[0]).toHaveProperty('currency_id');
        expect(resBody.data.eventList[0]).toHaveProperty('min_price');
        expect(resBody.data.eventList[0]).toHaveProperty('max_price');
        expect(resBody.data.eventList[0]).toHaveProperty('booked_tickets');
        expect(resBody.data.eventList[0]).toHaveProperty('remaining_quantity');
        expect(resBody.data.eventList[0]).toHaveProperty('created_by');
        expect(resBody.data.eventList[0]).toHaveProperty('favourite_status');
    });
});