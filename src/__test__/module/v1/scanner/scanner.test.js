import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    scannerDetails = JSON.parse(localStorage.getItem('authUserData')).scannerDetails,
    encryptedIds = JSON.parse(localStorage.getItem('encryptedId'));

describe('scanner module test cases', () => {

    test('test endpoint /scanner/checkIn when headers are missing or enterd wrong', async () => {
        const response = await request(app).put('/v1/scanner/checkIn').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /scanner/checkIn when access token not provide', async () => {
        const response = await request(app).put('/v1/scanner/checkIn').set(apiHeader);
        expect(response.body.code).toBe(103);
    });

    // login scanner user to access scann ticket API.
    test('login scanner app to access scann ticket API', async () => {
        const sendData = { email: scannerDetails.email, password: scannerDetails.password }
        const response = await request(app).post('/v1/scanner/login').set(apiHeader).send(sendData);
        const resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('token');
        apiHeader['access-token'] = resBody.data.token;
    });

    test('test endpoint /scanner/checkIn when required parameter not provide', async () => {
        const response = await request(app).put('/v1/scanner/checkIn').set(apiHeader).send({});
        expect(response.body).toHaveProperty('message');
    });

    test('test endpoint /scanner/checkIn when secret code not provided', async () => {
        const sendData = { secret_code: "" };
        const response = await request(app).put('/v1/scanner/checkIn').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(203);
    });

    test('test endpoint /scanner/checkIn when required key not exist in the secret code', async () => {
        const sendData = { secret_code: JSON.stringify({  "eventId": encryptedIds.eventId, "organizationId": encryptedIds.organizationId }) }
        const response = await request(app).put('/v1/scanner/checkIn').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(203);
    });

    test('test endpoint /scanner/checkIn when provide invalid encrypted ticket id', async () => {
        const sendData = { secret_code: JSON.stringify({ "ticketId": encryptedIds.encryptedTicketId.one+"Invalid", "eventId": encryptedIds.eventId, "organizationId": encryptedIds.organizationId }) }
        const response = await request(app).put('/v1/scanner/checkIn').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(203);
    });

    test(`test endpoint /scanner/checkIn when ticket's and scanner's organization id not match`, async () => {
        const sendData = { secret_code: JSON.stringify({ "ticketId": encryptedIds.encryptedTicketId.one, "eventId": encryptedIds.eventId, "organizationId": encryptedIds.two }) }
        const response = await request(app).put('/v1/scanner/checkIn').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(203);
    });

    test('test endpoint /scanner/checkIn when provided ticket unique id is not exist in DB', async () => {
        const sendData = { secret_code: JSON.stringify({ "ticketId": encryptedIds.encryptedTicketId.one, "eventId": encryptedIds.eventId, "organizationId": encryptedIds.organizationId }) }
        const response = await request(app).put('/v1/scanner/checkIn').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(205);
    });

    test('test endpoint /scanner/checkIn when provide correct data and ticket scanned successfully', async () => {
        const sendData = { secret_code: JSON.stringify({ "ticketId": encryptedIds.encryptedTicketId.three, "eventId": encryptedIds.eventId, "organizationId": encryptedIds.organizationId }) }
        const response = await request(app).put('/v1/scanner/checkIn').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(200);
    });

    test('test endpoint /scanner/checkIn when ticket already scanned', async () => {
        const sendData = { secret_code: JSON.stringify({ "ticketId": encryptedIds.encryptedTicketId.three, "eventId": encryptedIds.eventId, "organizationId": encryptedIds.organizationId }) }
        const response = await request(app).put('/v1/scanner/checkIn').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(204);
    });
});


