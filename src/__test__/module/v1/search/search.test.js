import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";


var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    customerDetails = JSON.parse(localStorage.getItem('authUserData')).customerSignupDetails;

describe('Search module test cases', () => {

    // create event API
    test('login with customer-user to set new token in headers', async () => {
        let data = { ...customerDetails },
            sendData = { 'email': data.email, 'password': data.password };
    
        const response = await request(app).post('/v1/customer/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.data).toHaveProperty('token');
        apiHeader['access-token'] = resBody.data.token;
    }, 20000); // Set timeout to 20 seconds

    // ------------------- Start search organizers api test cases --------------------------------------

    test('test endpoints /search/organizers when any header missing or entered wrong', async () => {
        var checkHeader = { ...apiHeader };
        checkHeader['api-key'] = '';
        const response = await request(app).get('/v1/search/organizers').set(checkHeader);

        expect(response.body.code).toBe(100);
    });

    test('test endpoints /search/organizers when invalid token', async () => {
        var checkHeader = { ...apiHeader }
        checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
        const response = await request(app).get('/v1/search/organizers').set(checkHeader);

        expect(response.body.code).toBe(104);
    });

    test('test endpoints /search/organizers when organizers displayed successfully', async () => {

        const response = await request(app).get('/v1/search/organizers').set(apiHeader).send({ 'fetchOrganizerType': '' });

        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
        expect(response.body.data).toHaveProperty('popular_organizers');
        expect(response.body.data.popular_organizers).toHaveProperty('organizer_list');
        expect(response.body.data).toHaveProperty('new_trending_organizers');
        expect(response.body.data.new_trending_organizers).toHaveProperty('organizer_list');
        expect(response.body.data).toHaveProperty('new_organizers');
        expect(response.body.data.new_organizers).toHaveProperty('organizer_list');
    });

    // ------------------- End search organizers api test cases --------------------------------------

    // ------------------- Start search organizers api test cases --------------------------------------

    test('test endpoints /search/events when any header missing or entered wrong', async () => {
        var checkHeader = { ...apiHeader };
        checkHeader['api-key'] = '';
        const response = await request(app).get('/v1/search/events').set(checkHeader);

        expect(response.body.code).toBe(100);
    });

    test('test endpoints /search/events when invalid token', async () => {
        var checkHeader = { ...apiHeader }
        checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
        const response = await request(app).get('/v1/search/events').set(checkHeader);

        expect(response.body.code).toBe(104);
    });

    test('test endpoints /search/events when organizers displayed successfully', async () => {

        const response = await request(app).get('/v1/search/events').set(apiHeader).send({ 'fetchEventType': '' });

        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
        expect(response.body.data).toHaveProperty('event_list');
    });
});

jest.setTimeout(10000);