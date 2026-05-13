import path from "path";
import { LocalStorage } from "node-localstorage";
var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    adminAuthService = container.resolve("adminAuthService"),
    adminAuthModel = container.resolve("adminAuthModel"),
    adminService = container.resolve("adminService"),
    adminModel = container.resolve("adminModel"),
    adminUserService = container.resolve("adminUserService"),
    adminUserModel = container.resolve("adminUserModel"),
    passwordHash = container.resolve("passwordHash"),
    commonHelpers = container.resolve("commonHelpers"),
    Email = container.resolve("Email");

jest.mock('../../../../../../modules/v1/admin/models/adminAuthModel');
jest.mock('../../../../../../modules/v1/admin/models/adminModel');
jest.mock('../../../../../../modules/v1/admin/models/adminUserModel');
jest.mock('../../../../../../helpers/commonHelpers');
jest.mock('../../../../../../utils/logger');
jest.mock('../../../../../../utils/passwordHash');
jest.mock('../../../../../../libraries/Email');


const adminLoginResponseObj = {
    full_name: 'Admin',
    email: 'admin@gmail.com',
    profile_img_relative_path: 'http://localhost:4200/image/admin.jpeg',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhZG1pbiI6dHJ1ZSwiYWRtaW5faWQiOiJ3ZEx3YmoiLCJhZG1pbl90eXBlIjoyLCJkZXZpY2VfaWQiOiJkZXZfbmV3IiwiaWF0IjoxNzA3MzkwOTc0LCJleHAiOjE3MTUxNjY5NzR9',
    token_expire_time: {
        tokenExpireDateTime: '2024-05-08T11:16:14.000Z',
        tokenExpireMinutes: 129600
    }
}

// Created adminAuthService function for admin normalLoginService.
describe('unit testing for adminAuthService/normalLoginService', () => {
    // prepare requestData
    const req = { body: { 'email': 'admin@mailinator.com', 'password': '$2a$10$tdqfivMgN4IHEp966FEor' } }

    it('handle admin normal login success response', async () => {

        await adminAuthModel.checkAdminEmailExist.mockResolvedValue({
            email: 'admin@mailinator.com',
            password: '$2a$10$tdqfivMgN4IHEp966FEor'
        });

        // mock updateAdminHeaders function
        adminAuthModel.updateAdminHeaders.mockResolvedValue(true);

        // Mock resetAdminHeaders function
        adminAuthModel.resetAdminHeaders.mockResolvedValue(true);

        // Mock the behavior of adminAuthModel.getAdminDetails to return admin details.
        await adminAuthModel.getAdminDetails.mockResolvedValue({
            fullname: 'admin',
            email: 'admin@mailinator.com',
            profile_img_relative_path: null
        });

        const getAdminLoginResponse = await commonHelpers.getAdminLoginResponse.mockResolvedValue(adminLoginResponseObj);

        let successResponseObj = { ...successResponse };
        successResponseObj.response = await getAdminLoginResponse();

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminAuthService.normalLoginService(req.body);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request for check invalid admin login credentials', async () => {

        await adminAuthModel.checkAdminEmailExist.mockResolvedValue(undefined);

        // Mocking commonHelpers.prepareResponse to get bad error response code
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponse);

        const result = await adminAuthService.normalLoginService(req.body);
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(400);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(400);
    });

    it('handle internal server error', async () => {

        // Mock the behavior of checkAdminEmailExist to return user data
        await adminAuthModel.checkAdminEmailExist.mockRejectedValue(new Error('Internal Server Error'));

        // Mocking commonHelpers.prepareResponse to get internal server response code
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminAuthService.normalLoginService(req.body);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

// Created adminService function for dashboard.
describe('unit testing for adminService/dashboard', () => {

    it('handle admin dashboard success response', async () => {
        adminModel.getDashboardMatrix.mockResolvedValue({
            total_event_count: 2,
            total_organization_count: 1,
            total_customer_count: 2,
        });
        
        // Mocking commonHelpers.prepareResponse to get success response code
        let successResponseObj = { ...successResponse };
        successResponseObj.response = { events_count: 2, organizers_count: 1, customers_count: 2 }
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminService.dashboard();
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
        expect(result.response).toHaveProperty('events_count');
        expect(result.response).toHaveProperty('organizers_count');
        expect(result.response).toHaveProperty('customers_count');
    });

    it('handle internal server error', async () => {
        adminModel.getDashboardMatrix.mockRejectedValue(new Error("internal server error"));

        // Mocking commonHelpers.prepareResponse to get internal server response code
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminService.dashboard();
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

// Created adminUserService function for addAdminUser.
describe('unit testing for adminUserService/addAdminUser', () => {
    // prepare requestData
    const req = {
        body: { 'name': 'Ayush Parasar', 'email': 'ayush@gmail.com', 'role': 1 },
        user: { admin_id: 1 }
    }

    it('handle add sub admin management success response', async () => {
        await adminAuthModel.checkAdminEmailExist.mockResolvedValue(false);
        await adminUserModel.checkEmailExistInUserManagement.mockResolvedValue(false);
        await commonHelpers.generateUniqueID.mockResolvedValue("8787488c-5b01-4b2a-a8fd-e2084f32c777");

        // Mock the behavior of adminUserModel.insertInvitedAdminUser to return add sub admin management.
        await adminUserModel.insertInvitedAdminUser.mockResolvedValue(1);
        await commonHelpers.customEncrypt.mockResolvedValue("96efc865de7b18555258ffd4aeb52697f44c4fe42966f7fbd8e3945a302f624d42a050c980debf97d980178cbcd5039413bed1fd3eae26e4ba8ad0ec73f0e9c252af9552caf059df064ccab125feab5a62d51cf44148e13674746bff120c8335868247103b7befed53f245a3eebb9d88");
        await Email.sendEmail.mockResolvedValue({ status: true });

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        const result = await adminUserService.addAdminUser(req);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle bad request for add sub admin management', async () => {

        await adminAuthModel.checkAdminEmailExist.mockResolvedValue({ email: 'admin@gmail.com' });

        // Mocking commonHelpers.prepareResponse to get bad error response code
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponse);

        const result = await adminUserService.addAdminUser(req.body);
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(400);
    });

    it('handle internal server error', async () => {

        // Mock the behavior of adminUserModel
        await adminUserModel.insertInvitedAdminUser.mockRejectedValue(new Error('Internal Server Error'));

        // Mocking commonHelpers.prepareResponse to get internal server response code
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminUserService.addAdminUser(req.body);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

// Created adminAuthService function for socail/normal signup.
describe('unit testing for adminAuthService/signup', () => {
    // prepare requestData
    const req = {
        body: {
            name: 'Ayush',
            email: 'ayush@gmail.com',
            unique_id: 'dc46b6edb521249e4062f95dd18680e77fc8a48c88261e975399154612732bd603308038263ed1622892c798e58e1d3ed0779be8eff5b06cf6ebdedd0a7f772ddf13a20ff6d73f1e7ebaf0a8e41f3a41ef92591c689a5f880a8de35f2990a719a4a967e4bb84171b0ce66a627de706e4cedafdcdc8fbb869c92c',
            password: 'Ayush@123'
        }
    }

    it('handle admin normal-signup success response', async () => {


        // Mock the behavior of adminAuthModel.signupAdmin to return sub admin normal signup.
        await adminAuthModel.signupAdmin.mockResolvedValue(1);

        const getAdminLoginResponse = await commonHelpers.getAdminLoginResponse.mockResolvedValue(adminLoginResponseObj);

        let successResponseObj = { ...successResponse };
        successResponseObj.response = await getAdminLoginResponse();

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminAuthService.signup(req.body);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle admin social-signup success response', async () => {
        const reqBody = { ...req.body };
        reqBody.social_key = "SK-123";
        reqBody.social_type = 2;
        // Mock the behavior of adminAuthModel.signupAdmin to return sub admin signup.
        await adminAuthModel.createSocialAdmin.mockResolvedValue(1);

        const getAdminLoginResponse = await commonHelpers.getAdminLoginResponse.mockResolvedValue(adminLoginResponseObj);

        let successResponseObj = { ...successResponse };
        successResponseObj.response = await getAdminLoginResponse();

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminAuthService.signup(reqBody);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle admin social-login success response', async () => {
        const reqBody = { ...req.body };
        reqBody.social_key = "SK-123";
        reqBody.social_type = 2;

        adminAuthModel.getSocialAdminData.mockResolvedValue({
            admin_id: 2
        });

        adminAuthModel.resetAdminHeaders.mockResolvedValue(true);

        // Mock the behavior of adminAuthModel.getAdminDetails to return admin details.
        await adminAuthModel.getAdminDetails.mockResolvedValue({
            fullname: 'admin',
            email: 'admin@mailinator.com',
            profile_img_relative_path: null
        });

        const getAdminLoginResponse = await commonHelpers.getAdminLoginResponse.mockResolvedValue(adminLoginResponseObj);

        let successResponseObj = { ...successResponse };
        successResponseObj.response = await getAdminLoginResponse();

        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        // call the signup function
        const result = await adminAuthService.signup(req.body);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request for email already exist in admin normal-signup', async () => {
        commonHelpers.customDecrypt.mockResolvedValue({
            "status": true,
            "decrypted": `{"email": "admin@passhub.com"}`
        });

        adminAuthModel.validateNCheckUnusedAdminUniqueRID.mockResolvedValue({ unique_record_id: "d682a983-5b7d-4098-88d1-f2f3192da551" });

        adminAuthModel.checkAdminEmailExist.mockResolvedValue({ email: 'admin@mailinator.com' });

        // prepare bad response
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 117
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminAuthService.signup(req.body);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(117);
    });

    it('handle bad request for invalid admin unique id in admin normal-signup', async () => {

        await commonHelpers.customDecrypt.mockResolvedValue({ status: false });

        // prepare response
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 155;

        // Mocking commonHelpers.prepareResponse to get bad error response code
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminAuthService.signup(req.body);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(155);
    });

    it('handle bad request for unable to signup sub admin user admin normal-signup', async () => {

        await adminAuthModel.signupAdmin.mockResolvedValue(undefined);

        // Mocking commonHelpers.prepareResponse to get bad error response code
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponse);

        const result = await adminAuthService.signup(req.body);
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(400);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(400);
    });

    it('handle internal server error', async () => {

        // Mock the behavior of adminAuthModel
        await adminAuthModel.signupAdmin.mockRejectedValue(new Error('Internal Server Error'));

        // Mocking commonHelpers.prepareResponse to get internal server response code
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminAuthService.signup(req.body);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

// Created adminAuthService function for logout.
describe('unit testing for adminAuthService/logout', () => {

    const req = { user: { 'admin_id': 1 } }

    it('handle admin logout success response', async () => {

        await adminAuthModel.adminLogout.mockResolvedValue(1)

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        const result = await adminAuthService.logout(req);
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(200);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
    });


    it('handle internal server error', async () => {

        await adminAuthModel.adminLogout.mockRejectedValue(new Error('Internal Server Error'));

        // Mocking commonHelpers.prepareResponse to get internal server response code
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminAuthService.logout(req);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

// Unit test cases for admin forgot password service function
describe('unit testing for admin AuthService/forgotPassword', () => {
    const requestBody = {
        "email": "admin@passhub.com",
        "skip_email_send": true
    }

    it('handle success response', async () => {
        // mock checkAdminEmailExist function to check email existanse
        adminAuthModel.checkAdminEmailExist.mockResolvedValue({
            "email": "admin@passhub.com"
        });

        // mock hellper function to get verification code 
        commonHelpers.getOtp.mockResolvedValue(1234);
        // mock hellper function to create encrypt key
        commonHelpers.customEncrypt.mockResolvedValue("c8e0d40f304a6e35061af3036b0b8f6b37e0f6d6d908e3ba8a57d899674625eac2059dbdffa6890afce2fcfd3816b27d4d5c95808fea0bed4bc1d7f709676b4b");
        //mock saveForgotPasswordCode model function
        adminAuthModel.saveForgotPasswordCode.mockResolvedValue(true);
        // mock prepareResponse to get success response
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        const result = await adminAuthService.forgotPassword(requestBody);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request response', async () => {
        // mock checkAdminEmailExist function to check email existanse
        adminAuthModel.checkAdminEmailExist.mockResolvedValue(false);

        // mock hellper function to get verification code 
        commonHelpers.getOtp.mockResolvedValue(1234);
        // mock hellper function to create encrypt key
        commonHelpers.customEncrypt.mockResolvedValue(null);
        //mock saveForgotPasswordCode model function
        adminAuthModel.saveForgotPasswordCode.mockResolvedValue(false);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 112 //email not exist.
        // mock prepareResponse to get bad request response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminAuthService.forgotPassword(requestBody);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(112);
        expect(result).toHaveProperty('response');
    });

    it('handle internal server error response', async () => {
        // mock checkAdminEmailExist function to get internal server error
        adminAuthModel.checkAdminEmailExist.mockRejectedValue(new Error('Internal Server Error'));

        // mock hellper function to get verification code 
        commonHelpers.getOtp.mockResolvedValue(1234);
        // mock hellper function to create encrypt key
        commonHelpers.customEncrypt.mockResolvedValue(null);
        //mock saveForgotPasswordCode model function to get internal server error
        adminAuthModel.saveForgotPasswordCode.mockRejectedValue(new Error('Internal Server Error'));

        // mock prepareResponse to get internal server error response
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminAuthService.forgotPassword(requestBody);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });

    it('if email not sent', async () => {
        const requestBody = { "email": "admin@gmail.com" }
        // mock checkAdminEmailExist function
        adminAuthModel.checkAdminEmailExist.mockResolvedValue({ email: 'admin@gmail.com' });

        // mock commonHelpers.getOtp function to get otp
        commonHelpers.getOtp.mockResolvedValue("1234");

        commonHelpers.customEncrypt.mockResolvedValue({ "encrypt_data": "df4sdfas12fs3df5s6df4s654f" });

        // mock Email.sendEmail function
        Email.sendEmail.mockResolvedValue({ status: false });

        // prepare bad response
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 123

        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminAuthService.forgotPassword(requestBody);
        // verify result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(123);

    });

});

// Unit test cases for admin reset password service function
describe('unit testing for admin AuthService/resetPassword', () => {
    const requestBody = {
        "unique_record": "c8e0d40f304a6e35061af3036b0b8f6b37e0f6d6d908e3ba8a57d899674625eac2059dbdffa6890afce2fcfd3816b27d4d5c95808fea0bed4bc1d7f709676b4b",
        "verification_code": 1234,
        "password": "example#123"
    }

    it('handle success response', async () => {
        commonHelpers.customDecrypt.mockResolvedValue({
            "status": true,
            "decrypted": `{"email": "admin@passhub.com"}`
        });

        adminAuthModel.checkAdminEmailExist.mockResolvedValue({
            'forgot_pass_unique_code': 1234,
        });

        passwordHash.cryptPassword.mockResolvedValue("$2a$10$9khcexrhc9fK3iq.UXRu1.NCSxuU6aQK9CDdbHD/Q0So9ccIzH/7i");

        adminAuthModel.updatePassword.mockResolvedValue(true);
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        const result = await adminAuthService.resetPassword(requestBody);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });


    it('handle bad request response', async () => {
        commonHelpers.customDecrypt.mockResolvedValue({
            "status": true,
            "decrypted": `{"email": "admin@passhub.com"}`
        });

        adminAuthModel.checkAdminEmailExist.mockResolvedValue(false);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 112
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminAuthService.resetPassword(requestBody);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(112);
        expect(result).toHaveProperty('response');
    });


    it('handle internal server error response', async () => {
        // mock customDecrypt to get error in catch block
        commonHelpers.customDecrypt.mockRejectedValue(new Error('customDecrypt not found'));

        // mock checkAdminEmailExist to get Internal server error
        adminAuthModel.checkAdminEmailExist.mockRejectedValue(new Error('Internal Server Error'));

        // mock prepareResponse to get internal server error response
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminAuthService.resetPassword(requestBody);
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });

    it('handle password updation failed response', async () => {
        commonHelpers.customDecrypt.mockResolvedValue({
            "status": true,
            "decrypted": `{"email": "admin@passhub.com"}`
        })

        adminAuthModel.checkAdminEmailExist.mockResolvedValue({
            'forgot_pass_unique_code': 1234,
        })

        passwordHash.cryptPassword.mockResolvedValue("$2a$10$9khcexrhc9fK3iq.UXRu1.NCSxuU6aQK9CDdbHD/Q0So9ccIzH/7i");


        adminAuthModel.updatePassword.mockResolvedValue(false);

        // prepare bad request response
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 150;

        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        // call actual function
        const result = await adminAuthService.resetPassword(requestBody);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(150);
    });

});

// Created adminUserService function for user management list.
describe('unit testing for adminUserService/getAdminUsers', () => {
    // prepare requestData
    const req = {}

    it('handle add sub admin user management list success response', async () => {
        const userManagementList = await adminUserModel.getAdminUsers.mockResolvedValue({
            "id": "nel5aK",
            "name": "Vin",
            "email": "vin@mailinator.com",
            "role": 2
        });

        const responseData = {
            'userManagementList': userManagementList()
        };

        const successResponseObj = { ...successResponse };
        successResponseObj.response = responseData

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminUserService.getAdminUsers(req);

        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle internal server error', async () => {

        // Mock the behavior of adminUserModel
        await adminUserModel.getAdminUsers.mockRejectedValue(new Error('Internal Server Error'));

        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminUserService.getAdminUsers(req.body);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

// Created adminUserService function for change user management role.
describe('unit testing for adminUserService/changeAdminUserRole', () => {
    // prepare requestData
    const req = { params: { "adminId": "lejRej" }, body: { "role": 1 } }

    it('handle sub admin change user management role success response', async () => {
        await adminUserModel.validateUserManagement.mockResolvedValue(1);
        await adminUserModel.setUserManagementRole.mockResolvedValue(1);

        const successResponseObj = { ...successResponse };
        successResponseObj.response = {}

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await adminUserService.changeAdminUserRole(req);

        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
    });

    it('handle bad request for check invalid adminId', async () => {

        await adminUserModel.validateUserManagement.mockResolvedValue([]);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 218

        // Mocking commonHelpers.prepareResponse to get bad response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminUserService.changeAdminUserRole(req);
        expect(result.status_code).toBe(400);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(218);
    });

    it('handle internal server error', async () => {

        // Mock the behavior of adminUserModel
        await adminUserModel.validateUserManagement.mockRejectedValue(new Error('Internal Server Error'));

        await adminUserModel.setUserManagementRole.mockRejectedValue(new Error('Internal Server Error'));

        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await adminUserService.changeAdminUserRole(req);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

// unit testing of admin service changePassword function.
describe('unit testing for adminService/changePassword', () => {

    const requestBody = {'password': 'oldPassword@123'}, userData = {admin_id: 1};

    it('handle bad response when old password not match', async () => {
        await adminModel.getPassword.mockResolvedValue({password: 'testOldPassword@123'});
        await passwordHash.compareSync.mockResolvedValue(false);

        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 115;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await adminService.changePassword(requestBody, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(115);
    });

    it('handle success response when password matched', async () => {
        await adminModel.getPassword.mockResolvedValue({password: 'oldPassword@123'});
        await passwordHash.compareSync.mockResolvedValue(true);
        await passwordHash.cryptPassword.mockResolvedValue(true);
        await adminModel.setPassword.mockResolvedValue(true);
        await commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        const result = await adminService.changePassword(requestBody, userData);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle internal server error', async () => {
        await adminModel.getPassword.mockRejectedValue(new Error("internal server error"));
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await adminService.changePassword(requestBody, userData);
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});