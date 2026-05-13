import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
   apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
   customerSignupDetails = JSON.parse(localStorage.getItem('authUserData')).customerSignupDetails,
   resetPassword = JSON.parse(localStorage.getItem('authUserData')).resetPassDetails;

describe('Settings module test cases', () => {

   // ------------------------------ Support api test cases :--------------------------------
   test('test endpoint support when any header missing or entered wrong', async () => {
      var checkHeader = { ...apiHeader };
      checkHeader['api-key'] = '';
      const response = await request(app).post(`/v1/support`).set(checkHeader);
      expect(response.body.code).toBe(100);
   });

   test('test endpoint support when invalid token', async () => {
      var checkHeader = { ...apiHeader }
      checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
      const response = await request(app).post(`/v1/support`).set(checkHeader);
      expect(response.body.code).toBe(104);
   });

   // Login with customer user.
   test('login with customer user to set new token in headers', async () => {
      let data = { ...customerSignupDetails };
      let sendData = { 'email': data.email, 'password': data.password, 'user_type': data.user_type };
      const response = await request(app).post('/v1/customer/login').set(apiHeader).send(sendData),
         resBody = response.body;
      expect(resBody.data).toHaveProperty('token');
      apiHeader['access-token'] = resBody.data.token;
   });

   test('test endpoint support title length invalid', async () => {
      let sendData = { 'title': 'a', 'description': 'hello' };
      const response = await request(app).post(`/v1/support`).set(apiHeader).send(sendData),
         resBody = response.body;
      expect(response.body.code).toBe(213);
      expect(response.body).toHaveProperty('data');
   });

   test('test endpoint support description length invalid', async () => {
      let sendData = { 'title': 'aa', 'description': 'q' };
      const response = await request(app).post(`/v1/support`).set(apiHeader).send(sendData),
         resBody = response.body;
      expect(response.body.code).toBe(214);
      expect(response.body).toHaveProperty('data');


   });

   test('test endpoint support title key is not available', async () => {
      let sendData = { 'description': 'aa' };
      const response = await request(app).post(`/v1/support`).set(apiHeader).send(sendData);
      expect(response.body).toHaveProperty('message');
   });

   test('test endpoint support description key is not available', async () => {
      let sendData = { 'title': 'aa' };
      const response = await request(app).post(`/v1/support`).set(apiHeader).send(sendData);
      expect(response.body).toHaveProperty('message');
   });

   test('test endpoint support when query send successfully', async () => {
      let sendData = { 'title': 'hello', 'description': 'test-desciption' };
      const response = await request(app).post(`/v1/support`).set(apiHeader).send(sendData);
      expect(response.body.code).toBe(200);
      expect(response.body).toHaveProperty('data');
   });


   // ------------------------------ Suggestion api test cases :--------------------------------
   test('test endpoint support/suggestImprovement when any header missing or entered wrong', async () => {
      var checkHeader = { ...apiHeader };
      checkHeader['api-key'] = '';
      const response = await request(app).post(`/v1/support/suggestImprovement`).set(checkHeader);
      expect(response.body.code).toBe(100);
   });

   test('test endpoint support/suggestImprovement when invalid token', async () => {
      var checkHeader = { ...apiHeader }
      checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
      const response = await request(app).post(`/v1/support/suggestImprovement`).set(checkHeader);
      expect(response.body.code).toBe(104);
   });

   test('test endpoint support/suggestImprovement description key is not available', async () => {
      const response = await request(app).post(`/v1/support/suggestImprovement`).set(apiHeader).send();
      expect(response.body).toHaveProperty('message');
   });

   test('test endpoint support/suggestImprovement when suggestion send successfully', async () => {
      let sendData = { 'description': 'test-desciption' };
      const response = await request(app).post(`/v1/support/suggestImprovement`).set(apiHeader).send(sendData);
      expect(response.body.code).toBe(200);
      expect(response.body).toHaveProperty('data');
   });


   // ------------------------------ Change password api test cases :--------------------------------
   test('test endpoint setting/changePassword  when any header missing or entered wrong', async () => {
      let checkHeader = { ...apiHeader };
      checkHeader['api-key'] = '';
      const response = await request(app).post(`/v1/setting/changePassword`).set(checkHeader);
      expect(response.body.code).toBe(100);
   });

   test('test endpoint setting/changePassword when invalid token', async () => {
      let checkHeader = { ...apiHeader }
      checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
      const response = await request(app).post(`/v1/setting/changePassword`).set(checkHeader);
      expect(response.body.code).toBe(104);
   });

   test('test endpoint setting/changePassword when request field not send', async () => {
      let checkHeader = { ...apiHeader }
      const response = await request(app).post(`/v1/setting/changePassword`).set(checkHeader).send({});
      expect(response.body).toHaveProperty('message');
   });

   test('test endpoint setting/changePassword when new_password field not send', async () => {
      let checkHeader = { ...apiHeader }
      let sendData = { 'old_password': 'Test@123' }
      const response = await request(app).post(`/v1/setting/changePassword`).set(checkHeader).send(sendData);
      expect(response.body).toHaveProperty('message');

   });

   test('test endpoint setting/changePassword  when old password does not match', async () => {
      let data = { ...resetPassword }
      data.old_password = "Test@123"
      const response = await request(app).post(`/v1/setting/changePassword`).set(apiHeader).send(data)
      expect(response.body).toHaveProperty('code');
      expect(response.body.code).toBe(115);
   });

   test('test endpoint setting/changePassword  when reset password successfully', async () => {
      let data = { ...resetPassword }
      data.old_password = "Pass@123"
      const response = await request(app).post(`/v1/setting/changePassword`).set(apiHeader).send(data);
      expect(response.body).toHaveProperty('code');
      expect(response.body.code).toBe(200);
   });


   // ------------------------------ Change notification status api test cases :--------------------------------
   test('test endpoint setting/changeNotificationStatus when any header missing or entered wrong', async () => {
      let checkHeader = { ...apiHeader };
      checkHeader['api-key'] = '';
      const response = await request(app).put(`/v1/setting/notificationStatus`).set(checkHeader);
      expect(response.body.code).toBe(100);
   });

   test('test endpoint setting/changeNotificationStatus when invalid token', async () => {
      let checkHeader = { ...apiHeader }
      checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
      const response = await request(app).put(`/v1/setting/notificationStatus`).set(checkHeader);
      expect(response.body.code).toBe(104);
   });

   test('test endpoint setting/changeNotificationStatus when request field not send', async () => {
      const response = await request(app).put(`/v1/setting/notificationStatus`).set(apiHeader).send({});
      expect(response.body).toHaveProperty('message');
   });

   test('test endpoint setting/changeNotificationStatus when password changed successfully', async () => {
      const requestBody = { notification_status: 1 }
      const response = await request(app).put(`/v1/setting/notificationStatus`).set(apiHeader).send(requestBody);
      expect(response.body.code).toBe(200);
   });


   // ------------------------------ Get required constants value api test cases :--------------------------------
   test('test endpoint /constants when any header missing or entered wrong', async () => {
      let checkHeader = { ...apiHeader };
      checkHeader['api-key'] = '';
      const response = await request(app).get(`/v1/constants`).set(checkHeader);
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /constants when required constants get successfully', async () => {
      const response = await request(app).get(`/v1/constants`).set(apiHeader);
      expect(response.body.code).toBe(200);
      expect(response.body.data).toHaveProperty("gallery_image_max_limit");
      expect(response.body.data).toHaveProperty("max_ticket_purchase_limit");
   });


   // ------------------------------ Get currency list api test cases :--------------------------------
   test('test endpoint /currency when any header missing or entered wrong', async () => {
      let checkHeader = { ...apiHeader };
      checkHeader['api-key'] = '';
      const response = await request(app).get(`/v1/currency`).set(checkHeader);
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /currency when currency list get successfully', async () => {
      const response = await request(app).get(`/v1/currency`).set(apiHeader);
      expect(response.body.code).toBe(200);
      expect(response.body.data[0]).toHaveProperty("id");
      expect(response.body.data[0]).toHaveProperty("currency_code");
      expect(response.body.data[0]).toHaveProperty("currency_code_am");
      expect(response.body.data[0]).toHaveProperty("currency_symbol");
      expect(response.body.data[0]).toHaveProperty("currency_symbol_am");
   });


   // ------------------------------ change language api test cases :--------------------------------
   test('test endpoint /setting/changeLanguage when any header missing or entered wrong', async () => {
      let checkHeader = { ...apiHeader };
      checkHeader['api-key'] = '';
      const response = await request(app).put(`/v1/setting/changeLanguage`).set(checkHeader);
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /setting/changeLanguage when provide invalid token', async () => {
      let checkHeader = { ...apiHeader }
      checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
      const response = await request(app).put(`/v1/setting/changeLanguage`).set(checkHeader);
      expect(response.body.code).toBe(104);
   });

   test('test endpoint /setting/changeLanguage when language changed successfully', async () => {
      const sendData = { "language": "am" }
      const response = await request(app).put(`/v1/setting/changeLanguage`).set(apiHeader).send(sendData);
      expect(response.body.code).toBe(200);
   });



   // ------------------------------ Get privacy-policy, T&C and aboutus api test cases :--------------------------------
   test('test endpoint /privacyPolicy when any header missing or entered wrong', async () => {
      let checkHeader = { ...apiHeader };
      checkHeader['api-key'] = '';
      const response = await request(app).get(`/v1/privacyPolicy`).set(checkHeader);
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /privacyPolicy when privacy policy fetch successfully', async () => {
      const queryData = {app_type: "customer", language: "am"}
      const response = await request(app).get(`/v1/privacyPolicy`).set(apiHeader).query(queryData);
      expect(response.body.code).toBe(200);
      expect(response.body.data).toHaveProperty('pageUrl');
   });

   test('test endpoint /termAndCondition when term & condition fetch successfully', async () => {
      const queryData = {app_type: "customer", language: "am"}
      const response = await request(app).get(`/v1/termAndCondition`).set(apiHeader).query(queryData);
      expect(response.body.code).toBe(200);
      expect(response.body.data).toHaveProperty('pageUrl');
   });

   test('test endpoint /aboutUs when about us fetch successfully', async () => {
      const queryData = {app_type: "customer", language: "am"}
      const response = await request(app).get(`/v1/aboutUs`).set(apiHeader).query(queryData);
      expect(response.body.code).toBe(200);
      expect(response.body.data).toHaveProperty('pageUrl');
   });
});