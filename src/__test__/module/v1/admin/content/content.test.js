import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    adminUserData = JSON.parse(localStorage.getItem('adminUserData')),
    adminDetails = adminUserData.adminDetails;

describe('Admin content module test cases', () => {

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

    test('test endpoint /admin/content/termsAndConditions when any header missing or entered wrong', async () => {
        const response = await request(app).post('/v1/admin/content/termsAndConditions').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/content/termsAndConditions when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).post('/v1/admin/content/termsAndConditions').set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/content/termsAndConditions when terms and conditions page updated successfully', async () => {
        const response = await request(app).post('/v1/admin/content/termsAndConditions').set(apiHeader).send({ "content": "This is <b>terms and conditions</b> page.", "language": "en", "app_type": "customer" })
        expect(response.body.code).toBe(200);
    });

    test('test endpoint /admin/content/aboutUs when any header missing or entered wrong', async () => {
        const response = await request(app).post('/v1/admin/content/aboutUs').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/content/aboutUs when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).post('/v1/admin/content/aboutUs').set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/content/aboutUs when about us page updated successfully', async () => {
        const response = await request(app).post('/v1/admin/content/aboutUs').set(apiHeader).send({ "content": "This is <b>about</b> us page.", "language": "en", "app_type": "customer" })
        expect(response.body.code).toBe(200);
    });

    test('test endpoint /admin/content/privacyPolicy when any header missing or entered wrong', async () => {
        const response = await request(app).post('/v1/admin/content/privacyPolicy').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/content/privacyPolicy when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).post('/v1/admin/content/privacyPolicy').set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/content/privacyPolicy when privacy policy page updated successfully', async () => {
        const response = await request(app).post('/v1/admin/content/privacyPolicy').set(apiHeader).send({ "content": "This is privacy policy page.", "language": "en", "app_type": "customer" })
        expect(response.body.code).toBe(200);
    });

    test('test endpoint /admin/content/termsAndConditions when any header missing or entered wrong', async () => {
        const response = await request(app).get('/v1/admin/content/termsAndConditions/customer/en').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/content/termsAndConditions when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).get('/v1/admin/content/termsAndConditions/customer/en').set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/content/termsAndConditions when terms and conditions page displyed successfully', async () => {
        const response = await request(app).get('/v1/admin/content/termsAndConditions/customer/en').set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/content/aboutUs when any header missing or entered wrong', async () => {
        const response = await request(app).get('/v1/admin/content/aboutUs/customer/en').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/content/aboutUs when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).get('/v1/admin/content/aboutUs/customer/en').set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/content/aboutUs when about us page displyed successfully', async () => {
        const response = await request(app).get('/v1/admin/content/aboutUs/customer/en').set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });

    test('test endpoint /admin/content/privacyPolicy when any header missing or entered wrong', async () => {
        const response = await request(app).get('/v1/admin/content/privacyPolicy/customer/en').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/content/privacyPolicy when access-token is invalid', async () => {
        var header = { ...apiHeader }
        header['access-token'] = '';
        const response = await request(app).get('/v1/admin/content/privacyPolicy/customer/en').set(header)
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/content/privacyPolicy when privacy policy page displyed successfully', async () => {
        const response = await request(app).get('/v1/admin/content/privacyPolicy/customer/en').set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty("data");

    });
});