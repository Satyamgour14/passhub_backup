import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    customerSignupDetails = JSON.parse(localStorage.getItem('authUserData')).customerSignupDetails,
    encryptedId = JSON.parse(localStorage.getItem('encryptedId'));

describe('Customer side organizer module test cases', () => {
    test(`login with customer to access customer's API`, async () => {
        let data = { ...customerSignupDetails },
            sendData = { 'email': data.email, 'password': data.password };
        const response = await request(app).post('/v1/customer/login').set(apiHeader).send(sendData);

        expect(response.body.data).toHaveProperty('token');
        apiHeader['access-token'] = response.body.data.token;
    });

    test('test endpoint /organizers/:organizer_id when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/v1/organizers/${encryptedId.organizerId}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /organizers/:organizer_id when provided organzer Id not exist', async () => {
        const response = await request(app).get(`/v1/organizers/${encryptedId.idNotExistInDB}`).set(apiHeader);
        expect(response.body.code).toBe(159);
    });

    test('test endpoint /organizers/:organizer_id when organizer detalils fetch successfully', async () => {
        const response = await request(app).get(`/v1/organizers/${encryptedId.organizerId}`).set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body.data).toHaveProperty('organizer_id');
        expect(response.body.data).toHaveProperty('organization_id');
        expect(response.body.data).toHaveProperty('organization_name');
        expect(response.body.data).toHaveProperty('events_count');
        expect(response.body.data).toHaveProperty('favourite_status');
        expect(response.body.data).toHaveProperty('organizer_picture');
        expect(response.body.data).toHaveProperty('gallery_images');
    });

});