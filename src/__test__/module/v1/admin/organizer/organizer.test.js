import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    adminUserData = JSON.parse(localStorage.getItem('adminUserData')),
    adminDetails = adminUserData.adminDetails,
    encryptedId = JSON.parse(localStorage.getItem('encryptedId'));

describe('Admin organizer module test cases', () => {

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

    test('test endpoint /admin/organizers when any header missing or entered wrong', async () => {
        const response = await request(app).get('/v1/admin/organizers').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/organizers when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).get('/v1/admin/organizers').set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/organizers when organizer list displayed successfully', async () => {
        const response = await request(app).get('/v1/admin/organizers').set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body.data).toHaveProperty("organizerList");
        expect(response.body.data.organizerList[0]).toHaveProperty("id");
        expect(response.body.data.organizerList[0]).toHaveProperty("name");
        expect(response.body.data.organizerList[0]).toHaveProperty("email");
        expect(response.body.data.organizerList[0]).toHaveProperty("address");
        expect(response.body.data.organizerList[0]).toHaveProperty("contact");
        expect(response.body.data.organizerList[0]).toHaveProperty("organizationName");
        expect(response.body.data.organizerList[0]).toHaveProperty("image");
    });

    test('test endpoint /admin/organizer/organizerId when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/v1/admin/organizer/${encryptedId.organizerId}/favourites`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/organizer/organizerId when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).get(`/v1/admin/organizer/${encryptedId.organizerId}`).set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/organizer/organizerId when invalid organizer id', async () => {
        const response = await request(app).get(`/v1/admin/organizer/sdhghs`).set(apiHeader)
        expect(response.body.code).toBe(159);
    });

    test('test endpoint /admin/organizer/organizerId when organizer details displayed successfully', async () => {
        const response = await request(app).get(`/v1/admin/organizer/${encryptedId.organizerId}`).set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body.data).toHaveProperty("id");
        expect(response.body.data).toHaveProperty("name");
        expect(response.body.data).toHaveProperty("email");
        expect(response.body.data).toHaveProperty("address");
        expect(response.body.data).toHaveProperty("contact");
        expect(response.body.data).toHaveProperty("organizationName");
        expect(response.body.data).toHaveProperty("usdAmount");
        expect(response.body.data).toHaveProperty("etbAmount");
        expect(response.body.data).toHaveProperty("favouriteCount");
        expect(response.body.data).toHaveProperty("image");
    });

    test('test endpoint /admin/organizer/:organizerId/favourites when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/v1/admin/organizer/${encryptedId.organizerId}/favourites`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/organizer/:organizerId/favourites when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).get(`/v1/admin/organizer/${encryptedId.organizerId}/favourites`).set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/organizer/:organizerId/favourites when invalid organizer id', async () => {
        const response = await request(app).get(`/v1/admin/organizer/hgdhsd/favourites`).set(apiHeader)
        expect(response.body.code).toBe(159);
    });

    test('test endpoint /admin/organizer/:organizerId/favourites when organizer favourite list displayed successfully', async () => {
        const response = await request(app).get(`/v1/admin/organizer/${encryptedId.organizerId}/favourites`).set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body.data).toHaveProperty("favouriteList");
    });

    test('test endpoint /admin/organizer/:organizerId/transactions when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/v1/admin/organizer/${encryptedId.organizerId}/transactions`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/organizer/:organizerId/transactions when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).get(`/v1/admin/organizer/${encryptedId.organizerId}/transactions`).set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/organizer/:organizerId/transactions when invalid organizer id', async () => {
        const response = await request(app).get(`/v1/admin/organizer/hgdhsd/transactions`).set(apiHeader)
        expect(response.body.code).toBe(159);
    });

    test('test endpoint /admin/organizer/:organizerId/transactions when organizer transaction history list displayed successfully', async () => {
        const response = await request(app).get(`/v1/admin/organizer/${encryptedId.organizerId}/transactions`).set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body.data).toHaveProperty("transactionList");
    });

    test('test endpoint /admin/organizer/:organizerId/staff when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/v1/admin/organizer/${encryptedId.organizerId}/staff`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/organizer/:organizerId/staff when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).get(`/v1/admin/organizer/${encryptedId.organizerId}/staff`).set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/organizer/:organizerId/staff when invalid organizer id', async () => {
        const response = await request(app).get(`/v1/admin/organizer/hgdhsd/staff`).set(apiHeader)
        expect(response.body.code).toBe(159);
    });

    test('test endpoint /admin/organizer/:organizerId/staff when organizer staff list displayed successfully', async () => {
        const response = await request(app).get(`/v1/admin/organizer/${encryptedId.organizerId}/staff`).set(apiHeader)
        expect(response.body.code).toBe(200);
        expect(response.body.data).toHaveProperty("staffList");
        expect(response.body.data.staffList[0]).toHaveProperty("id");
        expect(response.body.data.staffList[0]).toHaveProperty("name");
        expect(response.body.data.staffList[0]).toHaveProperty("email");
        expect(response.body.data.staffList[0]).toHaveProperty("role");
        expect(response.body.data.staffList[0]).toHaveProperty("image");
    });

    test('test endpoint /admin/organizer/:organizerId/changeActiveStatus when any header missing or entered wrong', async () => {
        const response = await request(app).put(`/v1/admin/organizer/${encryptedId.organizerId}/changeActiveStatus`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/organizer/:organizerId/changeActiveStatus when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).put(`/v1/admin/organizer/${encryptedId.organizerId}/changeActiveStatus`).set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/organizer/:organizerId/changeActiveStatus when invalid organizer id', async () => {
        const response = await request(app).put(`/v1/admin/organizer/hgdhsd/changeActiveStatus`).set(apiHeader)
        expect(response.body.code).toBe(159);
    });

    test('test endpoint /admin/organizer/:organizerId/changeActiveStatus when organizer event is active, Cannot change status', async () => {
        const response = await request(app).put(`/v1/admin/organizer/${encryptedId.organizerId}/changeActiveStatus`).set(apiHeader)
        expect(response.body.code).toBe(216);
    });
});