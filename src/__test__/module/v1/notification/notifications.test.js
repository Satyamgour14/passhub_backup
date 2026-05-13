import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
customerSignupDetails = JSON.parse(localStorage.getItem('authUserData')).customerSignupDetails;



describe('Notification module test cases', () => {

    // test cases for notification list API
    test('login with customer user to set new token in headers', async () => {
        let data = { ...customerSignupDetails },
           sendData = { 'email': data.email, 'password': data.password };
        const response = await request(app).post('/v1/customer/login').set(apiHeader).send(sendData),
           resBody = response.body;
  
        expect(resBody.data).toHaveProperty('token');
        apiHeader['access-token'] = resBody.data.token;
    });

    test('test endpoint /notificationsList when any header missing or entered wrong', async () => {
        const response = await request(app).get(`/v1/notifications?`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /notificationsList when fetch older notifications', async () => {
        const response = await request(app).get(`/v1/notifications?fetchType=0`).set(apiHeader),
        resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('notificationList');
    });


    // test cases for read notification API
    test('test endpoint /notifications-read when any header missing or entered wrong', async () => {
        const response = await request(app).put(`/v1/notifications/read`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /notifications-read when not provide any parameter', async () => {
        const response = await request(app).put(`/v1/notifications/read`).set(apiHeader).send({}),
        resBody = response.body;        
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /notifications-read when notification read status update successfully', async () => {
        const sendData = {
            rowKey:8267991211482,
            segment:'fav-org-2',
            createdAt:'2024-11-18T12:46:29.511Z'
        }
        const response = await request(app).put(`/v1/notifications/read`).set(apiHeader).send(sendData),
        resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody).toHaveProperty('data');
    });

});