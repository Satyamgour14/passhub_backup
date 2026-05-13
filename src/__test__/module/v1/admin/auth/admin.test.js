import app from "~/index";
import request from 'supertest';
import path from "path";
import BaseModel from "~/models/BaseModel";
import { LocalStorage } from "node-localstorage";

const fs = require('fs');

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    adminUserData = JSON.parse(localStorage.getItem('adminUserData')),
    adminDetails = adminUserData.adminDetails,
    subAdminDetails = adminUserData.subAdminDetails,
    socialSubAdminDetails = adminUserData.socialSubAdminDetails,
    adminResetPassword = adminUserData.adminResetPassword,
    baseModelObj = new BaseModel();

describe('Admin auth module test cases', () => {

    beforeAll(async () => {
        await baseModelObj.deleteAllSubAdmins();
    });

    /*********************************************************************/

    // Test cases for admin login API
    test('test endpoint /admin/login when any header missing or entered wrong', async () => {
        const response = await request(app).post('/v1/admin/login').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/login when entered invalid email', async () => {
        let sendData = { email: 'adminname@gmail.com', password: 'Mindiii@123' };
        const response = await request(app).post('/v1/admin/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(111);
    });

    test('test endpoint /admin/login when enter correct email but wrong password', async () => {
        let sendData = { email: adminDetails.email, password: 'Wrong@123' };
        const response = await request(app).post('/v1/admin/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(111);
    });

    test('test endpoint /admin/login enter correct credential for test success response', async () => {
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

    // Test cases for admin dashboard API
    test('test endpoint /admin/dashboard when any header missing or entered wrong', async () => {
        const response = await request(app).get('/v1/admin/statistics').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/dashboard when dashboard page got successfully', async () => {
        const response = await request(app).get('/v1/admin/statistics').set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    // Test cases for admin user management API
    test('test endpoint /admin/userManagement when any header missing or entered wrong', async () => {
        const response = await request(app).post('/v1/admin/userManagement').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/userManagement when required field not send', async () => {
        const response = await request(app).post('/v1/admin/userManagement').set(apiHeader).send();

        expect(response.body).toHaveProperty('message');
        expect(response.body.message).toBe("must have required property 'name'");

    });

    test('test endpoint /admin/userManagement when sub admin email empty', async () => {
        let sendData = {
            'name': subAdminDetails.name,
            'email': '',
            'role': subAdminDetails.role
        };
        const response = await request(app).post('/v1/admin/userManagement').set(apiHeader).send(sendData);

        expect(response.body).toHaveProperty('message');
        expect(response.body.message).toBe('Invalid email format.');

    });

    test('test endpoint /admin/userManagement when sub admin email sent and get success response', async () => {
        let sendData = {
            'name': subAdminDetails.name,
            'email': subAdminDetails.email,
            'role': subAdminDetails.role,
            'skip_email_send': true
        };
        const response = await request(app).post('/v1/admin/userManagement').set(apiHeader).send(sendData);

        // Set sub admin unique_id.
        subAdminDetails['unique_record_id'] = response.body.data
        expect(response.body).toHaveProperty('code');
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    // Test cases for sub admin social/normal signup API
    test('test endpoint /admin/signup when any header missing or entered wrong', async () => {
        const response = await request(app).post('/v1/admin/signup').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/signup when normal required picture file is not select', async () => {
        let sendData = { unique_id: '', name: '', email: 'adminname@gmail.com', password: 'Mindiii@123' };
        const response = await request(app).post('/v1/admin/signup').set(apiHeader).send(sendData),
            resBody = response.body;

        expect(resBody.code).toBe(157);
    });

    test('test endpoint /admin/signUp when normal sub admin picture extention is invalid', async () => {
        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.pdf'));
        let sendData = { 'unique_id': subAdminDetails.unique_record_id, 'name': subAdminDetails.name, 'email': subAdminDetails.email, 'password': subAdminDetails.password, 'confirm_password': subAdminDetails.confirm_password };

        const response = await request(app).post('/v1/admin/signUp')
            .set(apiHeader)
            .field(sendData)
            .attach('picture', imageBuffer, 'test_image.pdf'),
            resBody = response.body;
        expect(resBody.code).toBe(119);
    });

    test('test endpoint /admin/signUp when normal sub admin upload large size picture (grater then 10mb)', async () => {
        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image2.jpeg'));
        let sendData = { 'unique_id': subAdminDetails.unique_record_id, 'name': subAdminDetails.name, 'email': subAdminDetails.email, 'password': subAdminDetails.password, 'confirm_password': subAdminDetails.confirm_password };

        const response = await request(app).post('/v1/admin/signUp')
            .set(apiHeader)
            .field(sendData)
            .attach('picture', imageBuffer, 'test_image2.jpeg'),
            resBody = response.body;

        expect(resBody.code).toBe(118);
    });

    test('test endpoint /admin/signUp when normal sub admin signup successfully', async () => {
        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));

        let sendData = { 'unique_id': subAdminDetails.unique_record_id, 'name': subAdminDetails.name, 'email': subAdminDetails.email, 'password': subAdminDetails.password, 'confirm_password': subAdminDetails.confirm_password };

        const response = await request(app).post('/v1/admin/signUp')
            .set(apiHeader)
            .field(sendData)
            .attach('picture', imageBuffer, 'test_image.png'),
            resBody = response.body;

        expect(resBody.code).toBe(200);
        expect(resBody).toHaveProperty('data');
        expect(resBody.data).toHaveProperty('full_name');
        expect(resBody.data).toHaveProperty('email');
        expect(resBody.data).toHaveProperty('profile_img_relative_path');
        expect(resBody.data).toHaveProperty('token');
        expect(resBody.data).toHaveProperty('token_expire_time');
        expect(resBody.data.token_expire_time).toHaveProperty('tokenExpireDateTime');
        expect(resBody.data.token_expire_time).toHaveProperty('tokenExpireMinutes');
    });

    test('test endpoint /admin/signUp when normal sub admin already singup', async () => {
        const imageBuffer = fs.readFileSync(path.join(process.cwd(), '/src/__test__/test_pictures/test_image.png'));

        let sendData = { 'unique_id': subAdminDetails.unique_record_id, 'name': subAdminDetails.name, 'email': subAdminDetails.email, 'password': subAdminDetails.password, 'confirm_password': subAdminDetails.confirm_password };

        const response = await request(app).post('/v1/admin/signUp')
            .set(apiHeader)
            .field(sendData)
            .attach('picture', imageBuffer, 'test_image.png'),
            resBody = response.body;

        expect(resBody.code).toBe(156);
    });

    test('test endpoint /admin/userManagement when sub admin email sent and get success response', async () => {
        let sendData = {
            'name': socialSubAdminDetails.name,
            'email': socialSubAdminDetails.email,
            'role': socialSubAdminDetails.role,
            'skip_email_send': true
        };
        const response = await request(app).post('/v1/admin/userManagement').set(apiHeader).send(sendData);

        // Set sub admin unique_id.
        socialSubAdminDetails['unique_record_id'] = response.body.data

        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    test('test endpoint /admin/signUp When social sub admin does not have an unique_id', async () => {
        let sendData = { 'social_key': socialSubAdminDetails.social_key, 'social_type': socialSubAdminDetails.social_type, 'name': socialSubAdminDetails.name, 'email': socialSubAdminDetails.email, 'password': '', 'confirm_password': '' };

        const response = await request(app).post('/v1/admin/signUp').set(apiHeader).send(sendData),
            resBody = response.body;

        expect(resBody.code).toBe(154);

    });

    test('test endpoint /admin/signUp When social sub admin have an invalid unique_id', async () => {
        let sendData = {
            'unique_id': subAdminDetails.unique_record_id + 'sgdhgsdgh',
            'social_key': socialSubAdminDetails.social_key,
            'social_type': socialSubAdminDetails.social_type,
            'name': socialSubAdminDetails.name,
            'email': socialSubAdminDetails.email,
            'password': '',
            'confirm_password': ''
        };

        const response = await request(app).post('/v1/admin/signUp').set(apiHeader).send(sendData),
            resBody = response.body;

        expect(resBody.code).toBe(155);

    });

    test('test endpoint /admin/signUp When social sub admin have an invalid link', async () => {
        let sendData = { 'unique_id': subAdminDetails.unique_record_id, 'social_key': socialSubAdminDetails.social_key, 'social_type': socialSubAdminDetails.social_type, 'name': socialSubAdminDetails.name, 'email': socialSubAdminDetails.email, 'password': '', 'confirm_password': '' };

        const response = await request(app).post('/v1/admin/signUp').set(apiHeader).send(sendData),
            resBody = response.body;

        expect(resBody.code).toBe(156);

    });

    test('test endpoint /admin/signUp When social sub admin signup successfully', async () => {
        let sendData = { 'unique_id': socialSubAdminDetails.unique_record_id, 'social_key': socialSubAdminDetails.social_key, 'social_type': socialSubAdminDetails.social_type, 'name': socialSubAdminDetails.name, 'email': socialSubAdminDetails.email, 'password': '', 'confirm_password': '' };

        const response = await request(app).post('/v1/admin/signUp').set(apiHeader).send(sendData),
            resBody = response.body;

        expect(resBody.code).toBe(200);
        expect(resBody).toHaveProperty('data');
        expect(resBody.data).toHaveProperty('full_name');
        expect(resBody.data).toHaveProperty('email');
        expect(resBody.data).toHaveProperty('token');
    });


    test('test endpoint /admin/signUp When social sub admin social-login successfully', async () => {
        let sendData = {
            'social_key': socialSubAdminDetails.social_key,
            'social_type': socialSubAdminDetails.social_type,
            'email': socialSubAdminDetails.email,
        };

        const response = await request(app).post('/v1/admin/signUp').set(apiHeader).send(sendData),
            resBody = response.body;

        expect(resBody.code).toBe(200);
        expect(resBody).toHaveProperty('data');
        expect(resBody.data).toHaveProperty('full_name');
        expect(resBody.data).toHaveProperty('email');
        expect(resBody.data).toHaveProperty('token');
    });

    // Test cases for forgot-password API
    test('test endpoint /admin/forgot-password when any header missing or entered wrong', async () => {
        const response = await request(app).post('/v1/admin/forgotPassword').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/forgot-password when not provide any parameter', async () => {
        const response = await request(app).post('/v1/admin/forgotPassword').set(apiHeader).send({});
        expect(response.body).toHaveProperty('message');
        expect(response.body).toHaveProperty('data');
    });

    test('test endpoint /admin/forgot-password when entred email not exist', async () => {
        const sendData = {
            'email': "unstored@gmail.com"
        }
        const response = await request(app).post('/v1/admin/forgotPassword').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(112);
        expect(response.body).toHaveProperty('data');
    });

    test('test endpoint /admin/forgot-password when mail send successfully', async () => {
        const sendData = { ...subAdminDetails };
        sendData.skip_email_send = true;

        const response = await request(app).post('/v1/admin/forgotPassword').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(200);

        // assign the value encrypt data and verification code
        adminResetPassword.unique_record = response.body.data.encryptedLink;
        adminResetPassword.verification_code = response.body.data.verificationCode
    });


    // Test cases for reset-password API
    test('test endpoint /admin/reset-password when any header missing or entered wrong', async () => {
        const response = await request(app).post('/v1/admin/resetPassword').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/reset-password when not provide any parameter', async () => {
        const response = await request(app).post('/v1/admin/resetPassword').set(apiHeader).send({});
        expect(response.body).toHaveProperty('message');
        expect(response.body).toHaveProperty('data');
    });

    test('test endpoint /admin/reset-password when provide invalid unique record id', async () => {
        const sendData = { ...adminResetPassword };
        sendData.unique_record = "invalidUniqueRecordId321";
        const response = await request(app).post('/v1/admin/resetPassword').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(155);
        expect(response.body).toHaveProperty('data');
    });

    test('test endpoint /admin/reset-password when provided verification code not match', async () => {
        const sendData = { ...adminResetPassword };
        sendData.verification_code = 1234;
        const response = await request(app).post('/v1/admin/resetPassword').set(apiHeader).send(sendData);
        expect(response.body.code).toBe(125);
        expect(response.body).toHaveProperty('data');
    });

    test('test endpoint /admin/reset-password when password updated successfully', async () => {
        const response = await request(app).post('/v1/admin/resetPassword').set(apiHeader).send(adminResetPassword);
        expect(response.body.code).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    test('test endpoint /admin/reset-password when verification used and link expired', async () => {
        const response = await request(app).post('/v1/admin/resetPassword').set(apiHeader).send(adminResetPassword);
        expect(response.body.code).toBe(156);
        expect(response.body).toHaveProperty('data');
    });

    // Test cases for admin user management list API
    test('test endpoint /admin/userManagement when any header missing or entered wrong', async () => {
        const response = await request(app).get('/v1/admin/userManagement').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/userManagement when invalid access token', async () => {
        const header = { ...apiHeader };
        header['access-token'] = "";
        const response = await request(app).get('/v1/admin/userManagement').set(header);
        expect(response.body.code).toBe(103);
    });


    var adminId = "";
    test('test endpoint /admin/userManagement when admin user management list displyed successfuly', async () => {
        const response = await request(app).get('/v1/admin/userManagement').set(apiHeader);
        expect(response.body.code).toBe(200);
        expect(response.body.data).toHaveProperty("userManagementList");
        expect(response.body.data.userManagementList[0]).toHaveProperty("id");
        expect(response.body.data.userManagementList[0]).toHaveProperty("name");
        expect(response.body.data.userManagementList[0]).toHaveProperty("email");
        expect(response.body.data.userManagementList[0]).toHaveProperty("role");
        expect(response.body.data.userManagementList[0]).toHaveProperty("status");
        adminId = response.body.data.userManagementList[0].id
    });

    // Test cases for admin change user management role API
    test('test endpoint /admin/userManagement/adminId when any header missing or entered wrong', async () => {
        const response = await request(app).put(`/v1/admin/userManagement/${adminId}`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/userManagement/adminId when invalid access token', async () => {
        const header = { ...apiHeader };
        header['access-token'] = "";
        const response = await request(app).put(`/v1/admin/userManagement/${adminId}`).set(header);
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/userManagement/adminId when invalid user management id', async () => {
        const response = await request(app).put(`/v1/admin/userManagement/abcdef`).set(apiHeader);
        expect(response.body.code).toBe(218);
    });

    test('test endpoint /admin/userManagement/adminId when admin changed user management role fund released successfuly', async () => {
        const response = await request(app).put(`/v1/admin/userManagement/${adminId}`).set(apiHeader).send({ "role": 1 });
        expect(response.body.code).toBe(200);
    });

    test('test endpoint /admin/userManagement/adminId when admin changed user management role full access successfuly', async () => {
        const response = await request(app).put(`/v1/admin/userManagement/${adminId}`).set(apiHeader).send({ "role": 2 });
        expect(response.body.code).toBe(200);
    });

    // test cases of admin change password API
    test('test endpoint /admin/changePassword/adminId when any header missing or entered wrong', async () => {
        const response = await request(app).post(`/v1/admin/changePassword`).set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/changePassword/adminId when not provide any params', async () => {
        const response = await request(app).post(`/v1/admin/changePassword`).set(apiHeader).send({});
        expect(response.body).toHaveProperty('message');
    });

    test('test endpoint /admin/changePassword/adminId when old password not match', async () => {
        const sendData = {old_password:'oldPass@123', new_password:'newPass@123'}
        const response = await request(app).post(`/v1/admin/changePassword`).set(apiHeader).send(sendData);
        expect(response.body.code).toBe(115);
    });

    test('test endpoint /admin/changePassword/adminId when password changed successfully', async () => {
        const sendData = {old_password:'Admin@123', new_password:'Admin@123'}
        const response = await request(app).post(`/v1/admin/changePassword`).set(apiHeader).send(sendData);
        expect(response.body.code).toBe(200);
    });


    // Test cases for admin logout API
    test('test endpoint /admin/logout when any header missing or entered wrong', async () => {
        const response = await request(app).get('/v1/admin/logout').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/logout when admin logout successfully', async () => {

        const response = await request(app).get('/v1/admin/logout').set(apiHeader),
            resBody = response.body;
    });
});