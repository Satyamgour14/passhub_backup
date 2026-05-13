/**
 * This file cover test cases for following API-
 *  - add staff
 *  - staff list
 *  - change role
 *  - delete staff
 */

// import dependancy
import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    authUserData = JSON.parse(localStorage.getItem('authUserData')),
    organizerDetails = authUserData.organizerSignupDetails,
    scannerDetails = authUserData.scannerDetails,
    encryptedId = JSON.parse(localStorage.getItem('encryptedId'));


describe('organizer Staff module test cases', () => {

    var staffIdToCheckDeleteStaff = null, staffIdToCheckChangeStaffRole = null;

    // logged in organizer and set access-token
    test("login with organizer-user to set new token in headers", async () => {
        const data = { ...organizerDetails },
            sendData = { 'email': data.email, 'password': data.password };

        const response = await request(app).post('/v1/organizer/login').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('token');
        apiHeader['access-token'] = resBody.data.token;
    });


    /** add staff API */
    test("test endpoint /add-staff when any header missing or entered wrong", async () => {
        const response = await request(app).post('/v1/organizer/staff').set({}),
            resBody = response.body;
        expect(resBody.code).toBe(100);
        expect(resBody).toHaveProperty('errors');
    });

    test("test endpoint /add-staff when not provide any parameters", async () => {
        const response = await request(app).post('/v1/organizer/staff').set(apiHeader).send({}),
            resBody = response.body;
        expect(resBody).toHaveProperty('message');
    });

   /*  test("test endpoint /add-staff when api call to get secret code and other required parameter not provide", async () => {
        const response = await request(app).post('/v1/organizer/staff').set(apiHeader).send({ status: 1 }),
            resBody = response.body;
        expect(resBody).toHaveProperty('message');
    }); */

    const addScannerStaffObj = {
        'user_image' : null,
        'name': `${scannerDetails.first_name} ${scannerDetails.last_name}`,
        'email': scannerDetails.email,
        'user_role': scannerDetails.role,
        'skip_email_send': true
    }

    test("test endpoint /add-staff when enter exist email", async () => {
        const sendData = { ...addScannerStaffObj };
        sendData.email = organizerDetails.email;
        sendData.user_role = 2;

        const response = await request(app).post('/v1/organizer/staff').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(117);
    });

    test("test endpoint /add-staff when staff invited successfully", async () => {
        const response = await request(app).post('/v1/organizer/staff').set(apiHeader).send(addScannerStaffObj),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody).toHaveProperty('data');
        expect(resBody.data).toHaveProperty('secret_code');
        // set secret code in scanner details
        scannerDetails.secret_code = resBody.data.secret_code;
    });

    test("test endpoint /add-staff when staff member already added", async () => {
        const response = await request(app).post('/v1/organizer/staff').set(apiHeader).send(addScannerStaffObj),
            resBody = response.body;
        expect(resBody.code).toBe(117);
    });


    // signup scanner user (staff member)
    test('test endpoint /scanner/signup scanner user signup succesfully with received secret code', async () => {
        const headers = { ...apiHeader }
        headers['device-id'] = "DI-12345";
        headers['device-token'] = "DT-abcxyz";
        headers['access-token'] = "";
        const response = await request(app).post('/v1/scanner/signup').set(headers).send(scannerDetails),
        resBody = response.body
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('token');
        expect(resBody.data).toHaveProperty('token_expire_time');
        expect(resBody.data).toHaveProperty('refresh_token');
    });


    // invite other staff role
    const eventManagerObj = {
        'user_image' : null,
        'name': 'user',
        'email': 'user.manager@gmail.com',
        'user_role': 2,
        'skip_email_send': true
    }

    test("test endpoint /add-staff when event-manager invited successfully", async () => {
        const response = await request(app).post('/v1/organizer/staff').set(apiHeader).send(eventManagerObj),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody).toHaveProperty('data');
        expect(resBody.data).toHaveProperty('secret_code');
        eventManagerObj.secret_code = resBody.data.secret_code;        
    });


    /* staff list */
    test('test endpoint /staff-list when any header missing or entered wrong', async () => {
        const res = await request(app).get('/v1/organizer/staff?page_no=1&search=').set({}),
            resBody = res.body;
        expect(resBody.code).toBe(100);
        expect(resBody).toHaveProperty('errors');
    });

    test('test endpoint /staff-list when not provided any params', async () => {
        const res = await request(app).get('/v1/organizer/staff?').set(apiHeader),
            resBody = res.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /staff-list when organizer fetch staff list successfully', async () => {
        const res = await request(app).get('/v1/organizer/staff?page_no=1&search=').set(apiHeader),
            resBody = res.body;
        expect(resBody.code).toBe(200);
        expect(resBody).toHaveProperty('data');
        expect(resBody.data).toHaveProperty('staffList');
        expect(resBody.data.staffList[0]).toHaveProperty('staff_id');
        expect(resBody.data.staffList[0]).toHaveProperty('invited_email');
        expect(resBody.data.staffList[0]).toHaveProperty('signup_status');
        expect(resBody.data.staffList[0]).toHaveProperty('user_id');
        expect(resBody.data.staffList[0]).toHaveProperty('user_email');

        staffIdToCheckDeleteStaff = resBody.data.staffList[0].staff_id;
        staffIdToCheckChangeStaffRole = resBody.data.staffList[1].staff_id;
        
    });


    /* change staff member role */
    test('test endpoint /change-staff-role when any header missing or entered wrong', async () => {
        const res = await request(app).put(`/v1/organizer/staff/${staffIdToCheckChangeStaffRole}`).set({}),
            resBody = res.body;
        expect(resBody.code).toBe(100);
        expect(resBody).toHaveProperty('errors');
    });

    test('test endpoint /change-staff-role when staff member not exist', async () => {
        const res = await request(app).put(`/v1/organizer/staff/${encryptedId.idNotExistInDB}`).set(apiHeader).send({ user_role: 3 }),
            resBody = res.body;
        expect(resBody.code).toBe(167);
    });

    test('test endpoint /change-staff-role when enter invalid user role', async () => {
        const res = await request(app).put(`/v1/organizer/staff/${staffIdToCheckChangeStaffRole}`).set(apiHeader).send({ user_role: 0 }),
            resBody = res.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /change-staff-role when user role changed successfully', async () => {
        const res = await request(app).put(`/v1/organizer/staff/${staffIdToCheckChangeStaffRole}`).set(apiHeader).send({ user_role: 3 }),
            resBody = res.body;
        expect(resBody.code).toBe(200);
    });


    /* delete staff member */
    test('test endpoint /delete-staff-member when any header missing or entered wrong', async () => {
        const res = await request(app).delete(`/v1/organizer/staff/${staffIdToCheckDeleteStaff}`).set({}),
            resBody = res.body;
        expect(resBody.code).toBe(100);
        expect(resBody).toHaveProperty('errors');
    });

    test('test endpoint /delete-staff-member when staff member not exist', async () => {
        const res = await request(app).delete(`/v1/organizer/staff/${encryptedId.idNotExistInDB}`).set(apiHeader),
            resBody = res.body;
        expect(resBody.code).toBe(167);
    });

    test('test endpoint /delete-staff-member when staff member delete parmanently successfully', async () => {
        const res = await request(app).delete(`/v1/organizer/staff/${staffIdToCheckDeleteStaff}`).set(apiHeader),
            resBody = res.body;
        expect(resBody.code).toBe(200);
    });

})