import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    customerDetails = JSON.parse(localStorage.getItem('authUserData')).customerSignupDetails,
    encryptedId = JSON.parse(localStorage.getItem('encryptedId'));

var bookingId, ticketList;
describe('Customer ticket module test cases', () => {

    // Login with customer user.
    test('login with customer-user to set new token in headers', async () => {
        let data = { ...customerDetails },
            sendData = { 'email': data.email, 'password': data.password, 'user_type': data.user_type };

        const response = await request(app).post('/v1/customer/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.data).toHaveProperty('token');
        apiHeader['access-token'] = resBody.data.token;
    });


    // ------------------- Customer ticket list API test cases -------------------------
    test('test endPoint /customer-ticket-list if headers missing', async () => {
        const response = await request(app).get('/v1/tickets').set({}).send({}),
            resBody = response.body;
        expect(resBody.code).toBe(100);
        expect(resBody).toHaveProperty('errors');
    });

    test('test endPoint /customer-ticket-list if any parameter not provide', async () => {
        const response = await request(app).get('/v1/tickets').set(apiHeader).send({}),
            resBody = response.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endPoint /customer-ticket-list when ticket list fetch successfully', async () => {
        const response = await request(app).get('/v1/tickets?transactionDate=&fetchTicketType=1&page_no=1').set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody).toHaveProperty('data');
        expect(resBody.data).toHaveProperty('ticketList');
        bookingId = resBody.data.ticketList[0].bookingId;
    });


    // ------------------- Customer ticket details API test cases -------------------------
    test('test endpoint /customer-ticket-detail/bookingId when any header missing or entered wrong', async () => {
        var checkHeader = { ...apiHeader };
        checkHeader['api-key'] = '';
        const response = await request(app).get(`/v1/tickets/${bookingId}`).set(checkHeader);
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /customer-ticket-detail/bookingId when invalid token', async () => {
        var checkHeader = { ...apiHeader }
        checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
        const response = await request(app).get(`/v1/tickets/${bookingId}`).set(checkHeader);
        expect(response.body.code).toBe(104);
    });

    test('test endpoint /customer-ticket-detail/bookingId when data not found', async () => {
        const response = await request(app).get(`/v1/tickets/${encryptedId.idNotExistInDB}`).set(apiHeader);
        expect(response.body.code).toBe(211);
    });

    test('test endpoint /customer-ticket-detail/bookingId when ticket detail fetch successfully', async () => {
        const response = await request(app).get(`/v1/tickets/${bookingId}`).set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body.data).toHaveProperty('bookingId');
        expect(response.body.data).toHaveProperty('eventName');
        expect(response.body.data).toHaveProperty('latitude');
        expect(response.body.data).toHaveProperty('longitude');
        expect(response.body.data).toHaveProperty('grouppedTicketList');
        expect(response.body.data).toHaveProperty('paymentBreakdown');
        // store ticket list in ticketList
        ticketList = response.body.data;
    });


    // ------------------- Share Tickets API test cases -------------------------
    test('test endpoint /tickets/share when any header missing or entered wrong', async () => {
        const response = await request(app).post('/v1/tickets/share').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /tickets/share when not provide any params', async () => {
        const response = await request(app).post('/v1/tickets/share').set(apiHeader);
        expect(response.body).toHaveProperty('message');
    });

    test('test endpoint /tickets/share when ticket shared successfully', async () => {
        const sendData = {
            skipSendEmail: true,
            bookingId: ticketList.bookingId,
            ticketIds: ticketList.grouppedTicketList[0].ticketList[0].ticketId,
            email: 'test@mailinator.com',
            startDate: ticketList.startDate,
            endDate: ticketList.endDate,
            startAt: ticketList.eventStartAt,
            endAt: ticketList.eventEndAt,
        }
        const response = await request(app).post('/v1/tickets/share').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(200);
        expect(response.body.data).toHaveProperty('totalAvailable');
        expect(response.body.data).toHaveProperty('totalShared');
    });

    test('test endpoint /tickets/share when ticket not available to share', async () => {
        const sendData = {
            skipSendEmail: true,
            bookingId: ticketList.bookingId,
            ticketIds: ticketList.grouppedTicketList[0].ticketList[0].ticketId,
            email: 'test@mailinator.com',
            startDate: ticketList.startDate,
            endDate: ticketList.endDate,
            startAt: ticketList.eventStartAt,
            endAt: ticketList.eventEndAt,
        }
        const response = await request(app).post('/v1/tickets/share').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(209);
    });

});