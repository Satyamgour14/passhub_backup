import app from "~/index";
import request from 'supertest';
import path from "path";
import BaseModel from "~/models/BaseModel";
import { LocalStorage } from "node-localstorage";

const fs = require('fs'),
   container = require('~/dependency'),
   commonHelpers = container.resolve("commonHelpers");

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
   apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
   organizerDetails = JSON.parse(localStorage.getItem('authUserData')).organizerSignupDetails,
   scannerDetails = JSON.parse(localStorage.getItem('authUserData')).scannerDetails,
   customerSignupDetails = JSON.parse(localStorage.getItem('authUserData')).customerSignupDetails,
   socialUserDetails = JSON.parse(localStorage.getItem('authUserData')).socialUserDetails,
   encryptedId = JSON.parse(localStorage.getItem('encryptedId')),
   baseModelObj = new BaseModel();

const commonProfileData = {
   address: "Dewas",
   latitude: "22.962267",
   longitude: "76.050797",
   city: "Dewas",
   state: "Madhya Pradesh",
   state_code: "23",
   country: "India",
   postal_code: "455001",
   delete_gallery_img_id: ""
};

describe('Profile module test cases', () => {

   // Set customer access-token in headers.
   test('login with customer user to set new token in headers', async () => {
      let data = { ...customerSignupDetails },
         sendData = { 'email': data.email, 'password': data.password };
      const response = await request(app).post('/v1/customer/login').set(apiHeader).send(sendData),
         resBody = response.body;

      expect(resBody.data).toHaveProperty('token');
      apiHeader['access-token'] = resBody.data.token;
   });

   /* Get customer profile */
   test('test endpoint /get-customer-profile when customer profile detail fetch successfully', async () => {
      const response = await request(app).get(`/v1/customer/profile`).set(apiHeader),
         resBody = response.body;
      expect(resBody.code).toBe(200);
      expect(resBody).toHaveProperty("data");
      expect(resBody.data).toHaveProperty("customer_id");
      expect(resBody.data).toHaveProperty("first_name");
      expect(resBody.data).toHaveProperty("last_name");
      expect(resBody.data).toHaveProperty("email");
      expect(resBody.data).toHaveProperty("profile_image");
      expect(resBody.data).toHaveProperty("address");
      expect(resBody.data).toHaveProperty("latitude");
      expect(resBody.data).toHaveProperty("longitude");
      expect(resBody.data).toHaveProperty("city");
      expect(resBody.data).toHaveProperty("state");
      expect(resBody.data).toHaveProperty("state_code");
      expect(resBody.data).toHaveProperty("country");
      expect(resBody.data).toHaveProperty("postal_code");
      expect(resBody.data).toHaveProperty("signup_type");
      expect(resBody.data).toHaveProperty("content");
      expect(resBody.data.content).toHaveProperty("notification_status");
   });


   /* Edit customer profile API */
   test('test endpoint /edit-customer-profile when any header missing or entered wrong', async () => {
      const response = await request(app).put(`/v1/customer/profile`).set({});
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /edit-customer-profile when access-token is empty', async () => {
      var checkHeader = { ...apiHeader }
      checkHeader['access-token'] = '';
      const response = await request(app).put(`/v1/customer/profile`).set(checkHeader);
      expect(response.body.code).toBe(103);
   });

   test('test endpoint /edit-customer-profile when access-token is invalid', async () => {
      var checkHeader = { ...apiHeader }
      checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
      const response = await request(app).put(`/v1/customer/profile`).set(checkHeader);
      expect(response.body.code).toBe(104);
   });

   test('test endpoint /edit-customer-profile when not provide any parameters', async () => {
      const response = await request(app).put(`/v1/customer/profile`).set(apiHeader).send({});
      expect(response.body).toHaveProperty('message');
   });

   test('test endpoint /edit-customer-profile when email alredy exist', async () => {
      const duplicateEmailData = { ...customerSignupDetails, ...commonProfileData, email: scannerDetails.email };
      const response = await request(app).put(`/v1/customer/profile`).set(apiHeader).send(duplicateEmailData);
      expect(response.body.code).toBe(117);
   });

   test('test endpoint /edit-customer-profile when user image extention is not valid', async () => {
      const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.pdf'));
      const dataWithImage = { ...customerSignupDetails, ...commonProfileData };
      const response = await request(app).put(`/v1/customer/profile`)
         .set(apiHeader)
         .field(dataWithImage)
         .attach('profile_image', imageBuffer, 'test_image.pdf'),
         resBody = response.body;
      expect(resBody.code).toBe(119);
   });

   test('test endpoint /edit-customer-profile when user upload large size image (grater than 10mb)', async () => {

      const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image2.jpeg'));
      const dataWithImage = { ...customerSignupDetails, ...commonProfileData };

      const response = await request(app).put(`/v1/customer/profile`)
         .set(apiHeader)
         .field(dataWithImage)
         .attach('profile_image', imageBuffer, 'test_image2.jpeg'),
         resBody = response.body;
      expect(resBody.code).toBe(118);
   });

   test('test endpoint /edit-customer-profile when customer profile details updated successfully', async () => {
      const EmailData = { ...customerSignupDetails, ...commonProfileData };
      const response = await request(app).put(`/v1/customer/profile`).set(apiHeader).send(EmailData);
      expect(response.body.code).toBe(200);
   });


   /* Edit customer-location API */
   test('test endpoint /edit-customer-location when not provide any parameters', async () => {
      const response = await request(app).put('/v1/customer/profile/location').set(apiHeader).send({});
      expect(response.body).toHaveProperty('message');
   });

   test('test endpoint /edit-customer-location when customer location updated successfully', async () => {
      const sendData = {
         'address': 'LIG Square, Indore, Madhya Pradesh,India',
         'latitude': 22.451200,
         'longitude': 77.463000,
         'city': 'Indore',
         'state': 'Madhya Pradesh',
         'state_code': 'MP',
         'country': 'India',
         'postal_code': 452011,
      }
      const response = await request(app).put('/v1/customer/profile/location').set(apiHeader).send(sendData);
      const resBody = response.body;
      expect(resBody.code).toBe(200);
   });


   /* Fetch customer activity count */
   test('test endpoint /fetch-customer-activity when customer activities fetch successfully', async () => {
      const response = await request(app).get(`/v1/customer/activitiesCount`).set(apiHeader),
         resBody = response.body;
      expect(resBody.code).toBe(200);
      expect(resBody.data).toHaveProperty("ticketsCount");
      expect(resBody.data).toHaveProperty("favouriteEventCount");
      expect(resBody.data).toHaveProperty("favouriteOrganizerCount");
   });

   /* link customer social account */
   test("test endPoint /customer-linkAccount when any header missing or entered wrong", async () => {
      const response = await request(app).post('/v1/customer/profile/linkAccount').set({}),
         resBody = response.body;
      expect(resBody.code).toBe(100);
      expect(resBody).toHaveProperty('errors');
   });

   test('test endpoint /customer-linkAccount when access-token is empty', async () => {
      var checkHeader = { ...apiHeader }
      checkHeader['access-token'] = '';
      const response = await request(app).post(`/v1/customer/profile/linkAccount`).set(checkHeader);
      expect(response.body.code).toBe(103);
   });

   test('test endpoint /customer-linkAccount when access-token is invalid', async () => {
      var checkHeader = { ...apiHeader }
      checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
      const response = await request(app).post(`/v1/customer/profile/linkAccount`).set(checkHeader);
      expect(response.body.code).toBe(104);
   });

   test('test endpoint /customer-linkAccount when not provide any parameter', async () => {
      const response = await request(app).post(`/v1/customer/profile/linkAccount`).set(apiHeader).send({});
      expect(response.body).toHaveProperty('message');
   });

   test('test endpoint /customer-linkAccount when provide invalid email', async () => {
      const sendData = { ...socialUserDetails, social_email: 'customer@com', social_key: 'ThisIsMyCustomerUniqueKey' };
      const response = await request(app).post(`/v1/customer/profile/linkAccount`).set(apiHeader).send(sendData);
      expect(response.body).toHaveProperty('message');
   });

   test('test endpoint /customer-linkAccount when customer social account is already exist', async () => {
      const validData = { ...socialUserDetails };
      const response = await request(app).post(`/v1/customer/profile/linkAccount`).set(apiHeader).send(validData);
      expect(response.body.code).toBe(178);
   });

   test('test endpoint /customer-linkAccount when customer social email is already exist', async () => {
      const validData = { ...socialUserDetails, social_email: 'user.customer@gmail.com', social_key: 'ThisIsMyCustomerUniqueKey' };
      const response = await request(app).post(`/v1/customer/profile/linkAccount`).set(apiHeader).send(validData);
      expect(response.body.code).toBe(117);
   });

   test('test endpoint /customer-linkAccount when customer social account linked successfully', async () => {
      const validData = { ...socialUserDetails, social_email: 'customer.social@gmail.com', social_key: 'ThisIsMyCustomerUniqueKey' };
      const response = await request(app).post(`/v1/customer/profile/linkAccount`).set(apiHeader).send(validData);
      expect(response.body.code).toBe(200);
   });


   /* get customer linked account */
   test('test endpoint /fetch-customer-linkAccount when social linked account fetched successfully', async () => {
      const response = await request(app).get(`/v1/customer/linkedAccount`).set(apiHeader),
         resBody = response.body;
      expect(resBody.code).toBe(200);
      expect(resBody.data).toHaveProperty('google');
   });


   /* delete customer account */
   test('test endpoint /customer-delete-account when any header missing or entered wrong', async () => {
      const response = await request(app).delete(`/v1/customer/deleteAccount`).set({});
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /customer-delete-account when access-token is empty', async () => {
      var checkHeader = { ...apiHeader }
      checkHeader['access-token'] = '';
      const response = await request(app).delete(`/v1/customer/deleteAccount`).set(checkHeader);
      expect(response.body.code).toBe(103);
   });

   test('test endpoint /customer-delete-account when access-token is invalid', async () => {
      var checkHeader = { ...apiHeader }
      checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
      const response = await request(app).delete(`/v1/customer/deleteAccount`).set(checkHeader);
      expect(response.body.code).toBe(104);
   });

   test('test endpoint /customer-delete-account when customer account deleted successfully', async () => {
      var checkHeader = { ...apiHeader }
      const response = await request(app).delete(`/v1/customer/deleteAccount`).set(checkHeader);
      expect(response.body.code).toBe(200);
      const userId = await commonHelpers.decrypt('vbmOeY');
      // set user account not deleted
      await baseModelObj.setUserAccountNotDeleted({ user_id: userId });
   });

   // Set organizer access-token in headers
   test("login with organizer-user to set new token in headers", async () => {
      const data = { ...organizerDetails },
         sendData = { 'email': data.email, 'password': data.password };

      const response = await request(app).post('/v1/organizer/login').set(apiHeader).send(sendData),
         resBody = response.body;
      expect(resBody.code).toBe(200);
      expect(resBody.data).toHaveProperty('token');
      apiHeader['access-token'] = resBody.data.token;
   });

   /* get organizer profile */
   test("test endPoint /get-organizer-profile when any header missing or entered wrong", async () => {
      const response = await request(app).get('/v1/organizer/profile').set({}),
         resBody = response.body;
      expect(resBody.code).toBe(100);
      expect(resBody).toHaveProperty('errors');
   });

   test("test endPoint /get-organizer-profile when provide invalid api key", async () => {
      const sendHeaders = { ...apiHeader };
      sendHeaders['api-key'] = sendHeaders['api-key'] + "invalid";
      const response = await request(app).get('/v1/organizer/profile').set(sendHeaders),
         resBody = response.body;
      expect(resBody.code).toBe(102);
   });

   test("test endPoint /get-organizer-profile when user access token not set", async () => {
      const sendHeaders = { ...apiHeader };
      sendHeaders['access-token'] = '';
      const response = await request(app).get('/v1/organizer/profile').set(sendHeaders),
         resBody = response.body;
      expect(resBody.code).toBe(103);
   });

   test("test endPoint /get-organizer-profile when provide invalid access token", async () => {
      const sendHeaders = { ...apiHeader };
      sendHeaders['access-token'] = "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQasd4f";
      const response = await request(app).get('/v1/organizer/profile').set(sendHeaders),
         resBody = response.body;
      expect(resBody.code).toBe(104);
   });

   test("test endPoint /get-organizer-profile when organizer profile detail fetch successfully", async () => {
      const response = await request(app).get('/v1/organizer/profile').set(apiHeader).send(),
         resBody = response.body;
      expect(resBody.code).toBe(200);
      expect(resBody).toHaveProperty("data");
      expect(resBody.data).toHaveProperty("email");
      expect(resBody.data).toHaveProperty("bio");
      expect(resBody.data).toHaveProperty("first_name");
      expect(resBody.data).toHaveProperty("last_name");
      expect(resBody.data).toHaveProperty("phoneCountryCode");
      expect(resBody.data).toHaveProperty("phone_number");
      expect(resBody.data).toHaveProperty("address");
      expect(resBody.data).toHaveProperty("latitude");
      expect(resBody.data).toHaveProperty("longitude");
      expect(resBody.data).toHaveProperty("city");
      expect(resBody.data).toHaveProperty("state");
      expect(resBody.data).toHaveProperty("state_code");
      expect(resBody.data).toHaveProperty("country");
      expect(resBody.data).toHaveProperty("postal_code");
      expect(resBody.data).toHaveProperty("signup_type");
      expect(resBody.data).toHaveProperty("profile_image");
      expect(resBody.data).toHaveProperty("organization_name");
      expect(resBody.data).toHaveProperty("gallery_images");
      expect(resBody.data).toHaveProperty("content");
      expect(resBody.data.content).toHaveProperty("notification_status");
   });


   /* Edit organizer-profile */
   test("test endPoint /edit-organizer-profile when any header missing or entered wrong", async () => {
      const response = await request(app).put(`/v1/organizer/profile`).set({}),
         resBody = response.body;
      expect(resBody.code).toBe(100);
      expect(resBody).toHaveProperty('errors');
   });

   test('test endpoint /edit-organizer-profile when access-token is empty', async () => {
      var checkHeader = { ...apiHeader }
      checkHeader['access-token'] = '';
      const response = await request(app).put(`/v1/organizer/profile`).set(checkHeader);
      expect(response.body.code).toBe(103);
   });

   test('test endpoint /edit-organizer-profile when access-token is invalid', async () => {
      var checkHeader = { ...apiHeader }
      checkHeader['access-token'] = 'aahshgasghfs8dfsffsdsdfgdfgsdf8g6g6df';
      const response = await request(app).put(`/v1/organizer/profile`).set(checkHeader);
      expect(response.body.code).toBe(104);
   });

   test('test endpoint /edit-organizer-profile when not provide any parameter', async () => {
      const response = await request(app).put(`/v1/organizer/profile`).set(apiHeader).send({});
      expect(response.body).toHaveProperty('message');
   });

   test('test endpoint /edit-organizer-profile when user image extention is not valid', async () => {
      const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.pdf'));
      const dataWithImage = { ...organizerDetails, ...commonProfileData };
      const response = await request(app).put(`/v1/organizer/profile`)
         .set(apiHeader)
         .field(dataWithImage)
         .attach('profile_image', imageBuffer, 'test_image.pdf'),
         resBody = response.body;
      expect(resBody.code).toBe(119);
   });

   test('test endpoint /edit-organizer-profile when user upload large size image (grater than 10mb)', async () => {
      const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image2.jpeg'));
      const dataWithImage = { ...organizerDetails, ...commonProfileData };
      const response = await request(app).put(`/v1/organizer/profile`)
         .set(apiHeader)
         .field(dataWithImage)
         .attach('profile_image', imageBuffer, 'test_image2.jpeg'),
         resBody = response.body;
      expect(resBody.code).toBe(118);
   });

   test('test endpoint /edit-organizer-profile when email alredy exist', async () => {
      const sendData = { ...organizerDetails, ...commonProfileData, email: scannerDetails.email };
      const response = await request(app).put(`/v1/organizer/profile`).set(apiHeader).send(sendData);
      expect(response.body.code).toBe(117);
   });

   test('test endpoint /edit-organizer-profile When the number of uploaded gallery images is greater than the allowed quantity.', async () => {
      const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
      const dataWithImage = { ...organizerDetails, ...commonProfileData, delete_gallery_img_id: encryptedId.one };
      const response = await request(app).put(`/v1/organizer/profile`)
         .set(apiHeader)
         .field(dataWithImage)
         .attach('profile_image', imageBuffer, 'test_image.png')
         .attach('gallery_img', imageBuffer, 'test_image.png')
         .attach('gallery_img', imageBuffer, 'test_image.png')
         .attach('gallery_img', imageBuffer, 'test_image.png')
         .attach('gallery_img', imageBuffer, 'test_image.png')
         .attach('gallery_img', imageBuffer, 'test_image.png')
         .attach('gallery_img', imageBuffer, 'test_image.png')
         .attach('gallery_img', imageBuffer, 'test_image.png')
         .attach('gallery_img', imageBuffer, 'test_image.png')
         .attach('gallery_img', imageBuffer, 'test_image.png'),
         resBody = response.body;
      expect(resBody.code).toBe(120);
   });

   test('test endpoint /edit-organizer-profile when organizer profile details updated sucessfully', async () => {
      const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));
      const dataWithImage = { ...organizerDetails, ...commonProfileData, delete_gallery_img_id: encryptedId.one };
      const response = await request(app).put(`/v1/organizer/profile`)
         .set(apiHeader)
         .field(dataWithImage)
         .attach('profile_image', imageBuffer, 'test_image.png')
         .attach('gallery_img', imageBuffer, 'test_image.png'),
         resBody = response.body;
      expect(resBody.code).toBe(200);
   });

   /* Fetch organizer activity count */
   test('test endpoint /fetch-organizer-activity when organizer activities fetch successfully', async () => {
      const response = await request(app).get(`/v1/organizer/activitiesCount`).set(apiHeader),
         resBody = response.body;
      expect(resBody.code).toBe(200);
      expect(resBody.data).toHaveProperty("total_events");
   });


   /* link organizer social account */
   test("test endPoint /organizer-linkAccount when any header missing or entered wrong", async () => {
      const response = await request(app).post('/v1/organizer/profile/linkAccount').set({}),
         resBody = response.body;
      expect(resBody.code).toBe(100);
      expect(resBody).toHaveProperty('errors');
   });

   test('test endpoint /organizer-linkAccount when access-token is empty', async () => {
      var checkHeader = { ...apiHeader }
      checkHeader['access-token'] = '';
      const response = await request(app).post(`/v1/organizer/profile/linkAccount`).set(checkHeader);
      expect(response.body.code).toBe(103);
   });

   test('test endpoint /organizer-linkAccount when access-token is invalid', async () => {
      var checkHeader = { ...apiHeader }
      checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
      const response = await request(app).post(`/v1/organizer/profile/linkAccount`).set(checkHeader);
      expect(response.body.code).toBe(104);
   });

   test('test endpoint /organizer-linkAccount when organizer social email is already exist', async () => {
      const validData = { ...socialUserDetails, social_email: 'user.organizer@gmail.com', social_key: 'ThisIsMyOrganizerUniqueKey' };
      const response = await request(app).post(`/v1/organizer/profile/linkAccount`).set(apiHeader).send(validData);
      expect(response.body.code).toBe(117);
   });

   test('test endpoint /organizer-linkAccount when organizer social account linked successfully', async () => {
      const validData = { first_name: "social organizer", social_type: 1, social_key: "organizerLinkedAccount-socialKey", social_email: 'organizer.social2@gmail.com' };
      const response = await request(app).post(`/v1/organizer/profile/linkAccount`).set(apiHeader).send(validData);
      expect(response.body.code).toBe(200);
   });

   test('test endpoint /organizer-linkAccount when social account is already linked by social type', async () => {
      const validData = { ...socialUserDetails };
      const response = await request(app).post(`/v1/organizer/profile/linkAccount`).set(apiHeader).send(validData);
      expect(response.body.code).toBe(178);
   });


   /* delete organizer account */
   test('test endpoint /organizer-delete-account when organizer event is running', async () => {
      var checkHeader = { ...apiHeader }
      const response = await request(app).delete(`/v1/organizer/deleteAccount`).set(checkHeader);
      expect(response.body.code).toBe(234);
   });

   /* get organizer linked account */
   test('test endpoint /fetch-organizer-linkAccount when social linked account fetched successfully', async () => {
      const response = await request(app).get(`/v1/organizer/linkedAccount`).set(apiHeader),
         resBody = response.body;
      expect(resBody.code).toBe(200);
      expect(resBody.data).toHaveProperty('google');
   });

   test('test endpoint /customer/signUp social-login success response', async () => {
      const checkHeaders = { ...apiHeader };
      checkHeaders["device-id"] = 'DI-123'
      const response = await request(app).post('/v1/customer/signUp').set(checkHeaders).send(socialUserDetails),
         resBody = response.body;
      expect(resBody.data).toHaveProperty('token');
      apiHeader['access-token'] = resBody.data.token;
   });


   // Set scanner access-token in headers.
   test('login with scanner user to set new token in headers', async () => {
      let data = { ...scannerDetails },
         sendData = { 'email': data.email, 'password': data.password };
      const response = await request(app).post('/v1/scanner/login').set(apiHeader).send(sendData),
         resBody = response.body;
      expect(resBody.data).toHaveProperty('token');
      apiHeader['access-token'] = resBody.data.token;
   });

   /* get scanner profile API */
   test('test endpoint /get-scanner-profile when any header missing or entered wrong', async () => {
      const response = await request(app).get(`/v1/scanner/profile`).set({});
      expect(response.body.code).toBe(100);
   });

   test('test endpoint /get-scanner-profile when invalid token', async () => {
      var checkHeader = { ...apiHeader }
      checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
      const response = await request(app).get(`/v1/scanner/profile`).set(checkHeader);
      expect(response.body.code).toBe(104);
   });

   test('test endpoint /get-scanner-profile when scanner call organizer route to fetch profile details', async () => {
      const response = await request(app).get(`/v1/organizer/profile`).set(apiHeader);
      expect(response.body.code).toBe(121);
   });

   test('test endpoint /get-scanner-profile when scanner profile detail fetch successfully', async () => {
      const response = await request(app).get(`/v1/scanner/profile`).set(apiHeader),
         resBody = response.body;
      expect(resBody.code).toBe(200);
      expect(resBody).toHaveProperty('data');
      expect(resBody.data).toHaveProperty('firstName');
      expect(resBody.data).toHaveProperty('lastName');
      expect(resBody.data).toHaveProperty('email');
      expect(resBody.data).toHaveProperty('profileImage');
      expect(resBody.data).toHaveProperty('signup_type');
   });
});