import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    adminUserData = JSON.parse(localStorage.getItem('adminUserData')),
    adminDetails = adminUserData.adminDetails,
    encryptedId = JSON.parse(localStorage.getItem('encryptedId'))

describe('Admin customer module test cases', () => {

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

    // test cases for admin side cutomers list API
    test('test endpoint /admin/customers when any header missing or entered wrong', async () => {
        const response = await request(app).get('/v1/admin/customers').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/customers when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).get('/v1/admin/customers').set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/customers when customer list displayed successfully', async () => {
        const response = await request(app).get('/v1/admin/customers').set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
        expect(response.body.data).toHaveProperty("customerList");
        expect(response.body.data.customerList[0]).toHaveProperty("id");
        expect(response.body.data.customerList[0]).toHaveProperty("name");
        expect(response.body.data.customerList[0]).toHaveProperty("email");
        expect(response.body.data.customerList[0]).toHaveProperty("image");
    });

    // test cases for admin side customer details API
    test('test endpoint /admin/customer/customerId when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/v1/admin/customer/${encryptedId.customerId}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/customer/customerId when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).get(`/v1/admin/customer/${encryptedId.customerId}`).set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/customer/customerId when invalid customer id', async () => {
        const response = await request(app).get(`/v1/admin/customer/abcdef`).set(apiHeader)
        expect(response.body.code).toBe(160);
    });

    test('test endpoint /admin/customer/customerId when customer details displayed successfully', async () => {
        const response = await request(app).get(`/v1/admin/customer/${encryptedId.customerId}`).set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
        expect(response.body.data).toHaveProperty("id");
        expect(response.body.data).toHaveProperty("name");
        expect(response.body.data).toHaveProperty("email");
        expect(response.body.data).toHaveProperty("image");
    });

    // test cases for admin side customer's joined events list API
    test('test endpoint /admin/customer/customerId/events when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/v1/admin/customer/${encryptedId.customerId}/events`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/customer/customerId/events when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).get(`/v1/admin/customer/${encryptedId.customerId}/events`).set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/customer/customerId/events when invalid customer id', async () => {
        const response = await request(app).get(`/v1/admin/customer/abcdef/events`).set(apiHeader)
        expect(response.body.code).toBe(160);
    });

    test('test endpoint /admin/customer/customerId/events when customer events list displayed successfully', async () => {
        const response = await request(app).get(`/v1/admin/customer/${encryptedId.customerId}/events`).set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
        expect(response.body.data).toHaveProperty("customerEventList");

    });

    // test cases for admin side customer favourite organizers list API
    test('test endpoint /admin/customer/customerId/favourite when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/v1/admin/customer/${encryptedId.customerId}/favoruites`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/customer/customerId/favourite when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).get(`/v1/admin/customer/${encryptedId.customerId}/favoruites`).set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/customer/customerId/favourite when invalid customer id', async () => {
        const response = await request(app).get(`/v1/admin/customer/abcdef/favoruites`).set(apiHeader)
        expect(response.body.code).toBe(160);
    });

    test('test endpoint /admin/customer/customerId/favourite when customer favourites list displayed successfully', async () => {
        const response = await request(app).get(`/v1/admin/customer/${encryptedId.customerId}/favoruites`).set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");
        expect(response.body.data).toHaveProperty("customerFavouriteList");
    });

    // test cases for admin side change customer status API
    test('test endpoint /admin/customer/customerId/changeActiveStatus when any header missing or entered wrong', async () => {
        const response = await request(app).put(`/v1/admin/customer/${encryptedId.customerId}/changeActiveStatus`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/customer/customerId/changeActiveStatus when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).put(`/v1/admin/customer/${encryptedId.customerId}/changeActiveStatus`).set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/customer/customerId/changeActiveStatus when invalid customer id', async () => {
        const response = await request(app).put(`/v1/admin/customer/abcdef/changeActiveStatus`).set(apiHeader)
        expect(response.body.code).toBe(160);
    });

    test('test endpoint /admin/customer/customerId/changeActiveStatus when customer active status changed successfully', async () => {
        const response = await request(app).put(`/v1/admin/customer/${encryptedId.customerId}/changeActiveStatus`).set(apiHeader);
        expect(response.body.code).toBe(200);
    });

    test('test endpoint /admin/customer/customerId/changeActiveStatus when customer active status changed to active successfully', async () => {
        const response = await request(app).put(`/v1/admin/customer/${encryptedId.customerId}/changeActiveStatus`).set(apiHeader);
        expect(response.body.code).toBe(200);
    });
})