import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";
import commonConstants from '~/constants/commonConstants';


var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    customerDetails = JSON.parse(localStorage.getItem('authUserData')).customerSignupDetails,
    encryptedId = JSON.parse(localStorage.getItem('encryptedId'));

describe('Customer favourite module test cases', () => {

    // Login with customer user.
    test('login with customer-user to set new token in headers', async () => {
        let data = { ...customerDetails },
            sendData = { 'email': data.email, 'password': data.password, 'user_type': data.user_type };

        const response = await request(app).post('/v1/customer/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.data).toHaveProperty('token');
        apiHeader['access-token'] = resBody.data.token;
    });

    // ------------------- Start change favourite status api test cases --------------------------------------

    test('test endpoints /customerFavourites when any header missing or entered wrong', async () => {
        var checkHeader = { ...apiHeader };
        checkHeader['api-key'] = '';
        const response = await request(app).put('/v1/customerFavourites').set(checkHeader);

        expect(response.body.code).toBe(100);
    });

    test('test endpoints /customerFavourites when required request fields are not sent', async () => {
        const response = await request(app).put('/v1/customerFavourites').set(apiHeader).send({});
        expect(response.body).toHaveProperty('message');
        expect(response.body).toHaveProperty('data');
        expect(response.body.data).toHaveProperty('fields');
    });

    test('test endpoints /customerFavourites when invalid event id', async () => {

        let sendData = { object_id: encryptedId.invalidEventId, object_type: commonConstants.EVENT.OBJECT_TYPE.EVENT, action_type: 1 };
        const response = await request(app).put('/v1/customerFavourites').set(apiHeader).send(sendData);

        expect(response.body.code).toBe(158);
    });

    test('test endpoints /customerFavourites when invalid organizer id', async () => {

        let sendData = { object_id: encryptedId.invalidEventId, object_type: commonConstants.EVENT.OBJECT_TYPE.ORGANIZER, action_type: 1 };
        const response = await request(app).put('/v1/customerFavourites').set(apiHeader).send(sendData);

        expect(response.body.code).toBe(159);
    });

    test('test endpoints /customerFavourites when invalid event object type', async () => {

        let sendData = { object_id: encryptedId.invalidEventId, object_type: commonConstants.EVENT.OBJECT_TYPE.ORGANIZER, action_type: commonConstants.CUSTOMER_ACTION.FAVOURITE };
        const response = await request(app).put('/v1/customerFavourites').set(apiHeader).send(sendData);

        expect(response.body.code).toBe(159);
    });

    test('test endpoints /customerFavourites when invalid organizer object type', async () => {

        let sendData = { object_id: encryptedId.invalidEventId, object_type: commonConstants.EVENT.OBJECT_TYPE.EVENT, action_type: commonConstants.CUSTOMER_ACTION.FAVOURITE };
        const response = await request(app).put('/v1/customerFavourites').set(apiHeader).send(sendData);

        expect(response.body.code).toBe(158);
    });

    test('test endpoints /customerFavourites when event favourite successfully', async () => {

        let sendData = { object_id: encryptedId.favEventId, object_type: commonConstants.EVENT.OBJECT_TYPE.EVENT, action_type: commonConstants.CUSTOMER_ACTION.FAVOURITE };
        const response = await request(app).put('/v1/customerFavourites').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(200);
    });

    test('test endpoints /customerFavourites when organizer favourite successfully', async () => {

        let sendData = { object_id: encryptedId.organizerId, object_type: commonConstants.EVENT.OBJECT_TYPE.ORGANIZER, action_type: commonConstants.CUSTOMER_ACTION.FAVOURITE };
        const response = await request(app).put('/v1/customerFavourites').set(apiHeader).send(sendData);

        expect(response.body.code).toBe(200);
    });

    // ------------------- Start event favourite list api test cases --------------------------------------

    test('test endpoints /customer/favourite/events when any header missing or entered wrong', async () => {
        var checkHeader = { ...apiHeader };
        checkHeader['api-key'] = '';
        const response = await request(app).get('/v1/customer/favourite/events').set(checkHeader);

        expect(response.body.code).toBe(100);
    });

    test('test endpoints /customer/favourite/events when favourite event list displayed successfully', async () => {

        const response = await request(app).get('/v1/customer/favourite/events').set(apiHeader);
        expect(response.body).toHaveProperty('code');
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
        expect(response.body.data).toHaveProperty('event_list');
        expect(response.body.data.event_list[0]).toHaveProperty('id');
        expect(response.body.data.event_list[0]).toHaveProperty('event_name');
        expect(response.body.data.event_list[0]).toHaveProperty('event_type');
        expect(response.body.data.event_list[0]).toHaveProperty('start_date');
        expect(response.body.data.event_list[0]).toHaveProperty('end_date');
        expect(response.body.data.event_list[0]).toHaveProperty('address');
        expect(response.body.data.event_list[0]).toHaveProperty('latitude');
        expect(response.body.data.event_list[0]).toHaveProperty('longitude');
        expect(response.body.data.event_list[0]).toHaveProperty('isSold');
        expect(response.body.data.event_list[0]).toHaveProperty('favourite_status');
        expect(response.body.data.event_list[0]).toHaveProperty('min_price');
        expect(response.body.data.event_list[0]).toHaveProperty('max_price');
        expect(response.body.data.event_list[0]).toHaveProperty('cover_image');
        expect(response.body.data.event_list[0]).toHaveProperty('currency_id');
    });

    // ------------------- Start organizer favourite list api test cases --------------------------------------

    test('test endpoints /customer/favourite/organizers when any header missing or entered wrong', async () => {
        var checkHeader = { ...apiHeader };
        checkHeader['api-key'] = '';
        const response = await request(app).get('/v1/customer/favourite/organizers').set(checkHeader);

        expect(response.body.code).toBe(100);
    });

    test('test endpoints /customer/favourite/organizers when favourite organizer list displayed successfully', async () => {

        const response = await request(app).get('/v1/customer/favourite/organizers').set(apiHeader);

        expect(response.body).toHaveProperty('code');
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
        expect(response.body.data).toHaveProperty('organizer_list');
        expect(response.body.data.organizer_list[0]).toHaveProperty('organizer_id');
        expect(response.body.data.organizer_list[0]).toHaveProperty('first_name');
        expect(response.body.data.organizer_list[0]).toHaveProperty('last_name');
        expect(response.body.data.organizer_list[0]).toHaveProperty('organization_name');
        expect(response.body.data.organizer_list[0]).toHaveProperty('favourite_status');
        expect(response.body.data.organizer_list[0]).toHaveProperty('user_image_relative_path');
    });
});