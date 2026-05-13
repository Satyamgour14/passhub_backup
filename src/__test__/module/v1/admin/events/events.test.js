import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    adminUserData = JSON.parse(localStorage.getItem('adminUserData')),
    adminDetails = adminUserData.adminDetails,
    encryptedId = JSON.parse(localStorage.getItem('encryptedId'))

describe('Admin events module test cases', () => {

    test('test endpoint /admin/login When admin login successfully', async () => {
        let sendData = {
            'email': adminDetails.email,
            'password': adminDetails.password
        };
        const response = await request(app).post('/v1/admin/login').set(apiHeader).send(sendData),
            resBody = response.body;

        // Set access-token
        apiHeader['access-token'] = resBody.data.token;

        expect(resBody.code).toBe(200);
        expect(resBody).toHaveProperty('data');
        expect(resBody.data).toHaveProperty('full_name');
        expect(resBody.data).toHaveProperty('email');
        expect(resBody.data).toHaveProperty('token');
    });

    test('test endpoint /admin/events when any header missing or entered wrong', async () => {
        const response = await request(app).get('/v1/admin/events').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/events when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).get('/v1/admin/events').set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/events when event list displayed successfully', async () => {
        const response = await request(app).get('/v1/admin/events').set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
        expect(response.body.data).toHaveProperty("eventList");
        expect(response.body.data.eventList[0]).toHaveProperty("id");
        expect(response.body.data.eventList[0]).toHaveProperty("eventName");
        expect(response.body.data.eventList[0]).toHaveProperty("location");
        expect(response.body.data.eventList[0]).toHaveProperty("minPrice");
        expect(response.body.data.eventList[0]).toHaveProperty("maxPrice");
        expect(response.body.data.eventList[0]).toHaveProperty("startDate");
        expect(response.body.data.eventList[0]).toHaveProperty("endDate");
        expect(response.body.data.eventList[0]).toHaveProperty("fundReleased");
        expect(response.body.data.eventList[0]).toHaveProperty("organizerName");
        expect(response.body.data.eventList[0]).toHaveProperty("currencySymbol");
        expect(response.body.data.eventList[0]).toHaveProperty("coverImage");
    });

    test('test endpoint /admin/events/:eventId when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/v1/admin/events/${encryptedId.eventId}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/events/:eventId when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).get(`/v1/admin/events/${encryptedId.eventId}`).set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/events/:eventId when event not found', async () => {
        const response = await request(app).get(`/v1/admin/events/sdss32`).set(apiHeader);
        expect(response.body.code).toBe(145);

    });

    test('test endpoint /admin/events/:eventId when event details displayed successfully', async () => {
        const response = await request(app).get(`/v1/admin/events/${encryptedId.eventId}`).set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
        expect(response.body.data).toHaveProperty("eventDetails");
        expect(response.body.data).toHaveProperty("tickets");
        expect(response.body.data.eventDetails).toHaveProperty("id");
        expect(response.body.data.eventDetails).toHaveProperty("coverImage");
        expect(response.body.data.eventDetails).toHaveProperty("profileImage");
        expect(response.body.data.eventDetails).toHaveProperty("eventName");
        expect(response.body.data.eventDetails).toHaveProperty("startDate");
        expect(response.body.data.eventDetails).toHaveProperty("endDate");
        expect(response.body.data.eventDetails).toHaveProperty("startAt");
        expect(response.body.data.eventDetails).toHaveProperty("endAt");
        expect(response.body.data.eventDetails).toHaveProperty("favouriteCount");
        expect(response.body.data.eventDetails).toHaveProperty("fundReleased");
        expect(response.body.data.eventDetails).toHaveProperty("organizationName");
        expect(response.body.data.eventDetails).toHaveProperty("bio");
        expect(response.body.data.eventDetails).toHaveProperty("location");
        expect(response.body.data.eventDetails).toHaveProperty("minPrice");
        expect(response.body.data.eventDetails).toHaveProperty("maxPrice");
        expect(response.body.data.eventDetails).toHaveProperty("currencySymbol");
        expect(response.body.data.eventDetails).toHaveProperty("timeZone");
        expect(response.body.data.eventDetails).toHaveProperty("totalSales");
        expect(response.body.data.tickets[0]).toHaveProperty("ticketType");
        expect(response.body.data.tickets[0]).toHaveProperty("price");
        expect(response.body.data.tickets[0]).toHaveProperty("quantity");
        expect(response.body.data.tickets[0]).toHaveProperty("bookedQuantity");
        expect(response.body.data.tickets[0]).toHaveProperty("soldAmount");
    });

    test('test endpoint /admin/event/:eventId when any header missing or entered wrong', async () => {
        const response = await request(app).delete(`/v1/admin/event/${encryptedId.eventId}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/event/:eventId when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).delete(`/v1/admin/event/${encryptedId.eventId}`).set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/events/:eventId when event not found', async () => {
        const response = await request(app).delete(`/v1/admin/event/sdss32`).set(apiHeader);
        expect(response.body.code).toBe(145);

    });

    test('test endpoint /admin/event/:eventId when event deleted successfully', async () => {
        const response = await request(app).delete(`/v1/admin/event/${encryptedId.eventId}`).set(apiHeader);
        expect(response.body.code).toBe(200);
    });

    test('test endpoint /admin/event/:eventId/releaseFund when any header missing or entered wrong', async () => {
        const response = await request(app).put(`/v1/admin/event/${encryptedId.eventId}/releaseFund`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/event/:eventId/releaseFund when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).put(`/v1/admin/event/${encryptedId.eventId}/releaseFund`).set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/event/:eventId/releaseFund when event fund released successfully', async () => {
        const response = await request(app).put(`/v1/admin/event/${encryptedId.eventId}/releaseFund`).set(apiHeader);
        expect(response.body.code).toBe(200);
    });
})