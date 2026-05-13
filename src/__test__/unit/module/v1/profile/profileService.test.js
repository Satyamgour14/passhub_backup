import path from "path";
import { LocalStorage } from "node-localstorage";
import responseCodeConstant from '~/constants/responseCodeConstant';

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    organizerSignupDetails = JSON.parse(localStorage.getItem('authUserData')).organizerSignupDetails;

// import the dependency
const container = require('~/dependency'),
    profileService = container.resolve("profileService"),
    ProfileModel = container.resolve("ProfileModel"),
    DateTimeUtil = container.resolve("DateTimeUtil"),
    commonHelpers = container.resolve("commonHelpers");

jest.mock('../../../../../modules/v1/profile/models/ProfileModel');
jest.mock('../../../../../helpers/commonHelpers');
jest.mock('../../../../../utils/logger');
jest.mock('../../../../../utils/DateTimeUtil');

describe('unit testing for profileService/getOrganizerProfile', () => {
    const userData = { user_id: 1 };

    it('handle response if user account not found', async () => {
        ProfileModel.fetchOrganizerProfile.mockResolvedValue(false);
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.USER_NOT_FOUND;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await profileService.getOrganizerProfile(userData);
        expect(result.code).toBe(responseCodeConstant.USER_NOT_FOUND);
    });

    it('handle success response', async () => {
        ProfileModel.fetchOrganizerProfile.mockResolvedValue({
            profile_image: null,
            notification_enable: 1
        });
        ProfileModel.fetchOrganizerGalleryImages.mockResolvedValue([{ id: 1 }]);
        commonHelpers.encrypt.mockResolvedValue("lejRej");
        const successResponseObj = { ...successResponse };
        successResponseObj.response = organizerSignupDetails;
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await profileService.getOrganizerProfile(userData);
        expect(result.code).toBe(responseCodeConstant.SUCCESS);
        expect(result.response).toHaveProperty('email');
        expect(result.response).toHaveProperty('bio');
        expect(result.response).toHaveProperty('phone_number');
    });

    it('handle internal server error response', async () => {
        ProfileModel.fetchOrganizerProfile.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await profileService.getOrganizerProfile(userData);
        expect(result.code).toBe(responseCodeConstant.INTERNAL_ERROR);
    });

});

describe('unit testing for profileService/customerProfile', () => {
    // prepare requestData
    const req = { user: { 'user_id': 1 } };

    it('handle success response', async () => {
        ProfileModel.fetchCustomerProfile.mockResolvedValue({
            profile_image: null,
            customer_id: 1,
            first_name: "customer",
            address: "123 street, city, state, country",
            notification_enable: 1,
        });


        commonHelpers.encrypt.mockResolvedValue('lejRej');

        const successResponseObj = { ...successResponse };
        successResponseObj.response = {
            "customer_id": "penRe7",
            "first_name": "customer",
            "last_name": "test",
            "email": "customer.test@gmail.com",
            "profile_image": "http://localhost:4200/image/default_user.png",
            "address": "123 street, city, state, country",
            "latitude": 22.8974,
            "longitude": 75.7845,
            "city": "test city",
            "state": "test state",
            "state_code": "test SC",
            "country": "test country",
            "postal_code": "123",
            "signup_type": 1,
            "content": {
                "notification_status": 1
            }
        }

        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);
        const result = await profileService.customerProfile(req);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle bad response if user not found', async () => {
        ProfileModel.fetchCustomerProfile.mockResolvedValue(undefined);

        const badRequestResponseObj = { ...badRequestResponse }
        badRequestResponseObj.code = 215

        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await profileService.customerProfile(req);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(215);
    });

    it('handle internal server error response', async () => {
        ProfileModel.fetchCustomerProfile.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await profileService.customerProfile(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});

describe('unit testing for profileService/updateCustomerProfile', () => {
    const requestBody = { user: { 'user_id': 1, 'email': 'gour_events@passhub.org', 'user_type': 1 } },
        requestFiles = '',
        userData = { 'user_id': 1 };

    // Test case to handle success response
    it('handle email already exists', async () => {
        // prepare bad response
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 117
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await profileService.updateCustomerProfile(requestBody, requestFiles, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(117);
    });

    it('handle success response ', async () => {
        ProfileModel.isEmailAssignableToUser.mockResolvedValue(undefined);

        // await ProfileModel.checkEmailExistsWithoutUserId.mockRejectedValue(undefined);
        await ProfileModel.fetchUserDetails.mockResolvedValue({
            id: 62,
            first_name: 'Satyam',
            user_type: 1,
            email: 'satyam@mailinator.com',
            device_id: '123344',
            user_image_relative_path: 'https://passhubstorage.blob.core.windows.net/customer-profile-picture/7k6fv82lsopso0n.webp?sv=2023-11-03&st=2024-02-16T13%3A57%3A47Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=S1CuKeY42mpbqqoR9U5BmUu%2BM7cvF1IqO4CPlyiUVRg%3D',
            created_at: '2024-02-16T13:57:47.000Z',
            latitude: 22.70024,
            longitude: 75.90789
        });

        await ProfileModel.updateCustomerProfile(true);
        // Mocking commonHelpers.prepareResponse to get internal server error response code
        await commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        const result = await profileService.updateCustomerProfile(requestBody, requestFiles, userData);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
    });

    it('handle bad request response ', async () => {
        ProfileModel.isEmailAssignableToUser.mockResolvedValue(1);

        // Mocking commonHelpers.prepareResponse to get internal server error response code
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 117;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await profileService.updateCustomerProfile(requestBody, requestFiles, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(117);
    });

    it('handle internal server error response', async () => {
        // Mocking commonHelpers.prepareResponse to get internal server error response code
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await profileService.updateCustomerProfile(requestBody, requestFiles, userData);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});

describe('unit testing for profileService/updateCustomerLocation', () => {
    // prepare requestData
    const req = { user: { 'user_id': 1 } };

    it('handle success response', async () => {
        ProfileModel.checkIfValidCustomer.mockResolvedValue(true);
        ProfileModel.updateCustomerLocationDetails.mockResolvedValue(true);

        commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        const result = await profileService.updateCustomerLocation(req);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle bad response if user is invalid', async () => {
        ProfileModel.checkIfValidCustomer.mockResolvedValue(false);
        const badRequestResponseObj = { ...badRequestResponse }
        badRequestResponseObj.code = 215
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await profileService.updateCustomerLocation(req);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(215);
    });

    it('handle internal server error response if updation failed', async () => {
        ProfileModel.checkIfValidCustomer.mockResolvedValue(true);
        ProfileModel.updateCustomerLocationDetails.mockResolvedValue(false);
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await profileService.updateCustomerLocation(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });

    it('handle internal server error response', async () => {
        ProfileModel.checkIfValidCustomer.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await profileService.updateCustomerLocation(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});

describe('unit testing for profileService/linkSocialAccount', () => {
    const requestBody = { 'social_type': 1, 'social_key': 'ThisIsMyUniqSocialKey', 'social_email': 'user.social@gmail.com' },
        userData = { 'user_id': 4, 'user_type': 1 };

    // Test case to handle bad response
    it('handle social account already linked with social type', async () => {

        await ProfileModel.checkSocialRecordExistence.mockResolvedValue(1);

        // prepare bad response
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 178

        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await profileService.linkSocialAccount(requestBody, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(178);
    });

    // Test case to handle bad response
    it('handle social account already exist', async () => {
        await ProfileModel.checkSocialRecordExistence.mockResolvedValue(0);
        await ProfileModel.fetchSocialUserDetails.mockResolvedValue({
            user_id: 11,
            social_key: 'abhiandroidsocialaccount',
            social_email: 'abhi.social@gmail.com',
            social_type: 1,
            user_type: 1,
            status: 1,
            is_deleted: 0
        });
        // prepare bad response
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 175
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await profileService.linkSocialAccount(requestBody, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(175);
    });

    // Test case to handle bad response
    it('handle social account email already exist', async () => {
        await ProfileModel.checkSocialRecordExistence.mockResolvedValue(0);
        await ProfileModel.fetchSocialUserDetails.mockResolvedValue(undefined);
        await ProfileModel.checkEmailExists.mockResolvedValue({
            id: 11,
            user_type: 1,
            email: 'Anu@gmail.com'
        });
        // prepare bad response
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 117
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await profileService.linkSocialAccount(requestBody, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(117);
    });


    it('handle social account linked success response ', async () => {
        await ProfileModel.checkSocialRecordExistence.mockResolvedValue(0);
        await ProfileModel.fetchSocialUserDetails.mockResolvedValue(undefined);
        await ProfileModel.checkEmailExists.mockResolvedValue(undefined);
        await ProfileModel.addSocialUser.mockRejectedValue(true);

        const successResponseObj = { ...successResponse };
        successResponseObj.response = {}

        // Mocking commonHelpers.prepareResponse to get success response code
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);
        const result = await profileService.linkSocialAccount(requestBody, userData);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
    });

    it('handle internal server error response', async () => {
        await ProfileModel.checkSocialRecordExistence.mockRejectedValue(new Error('Internal Server Error'));
        await ProfileModel.fetchSocialUserDetails.mockRejectedValue(new Error('Internal Server Error'));
        await ProfileModel.checkEmailExists.mockRejectedValue(new Error('Internal Server Error'));
        await ProfileModel.addSocialUser.mockRejectedValue(new Error('Internal Server Error'));

        // Mocking commonHelpers.prepareResponse to get internal server error response code
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await profileService.linkSocialAccount(requestBody, userData);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });


});

describe('unit testing for profileService/getUserActivityCount', () => {
    const userData = { user_id: 1 },
        requestQuery = { user_type: 1 };

    it('handle success response', async () => {
        const response = ProfileModel.fetchCustomerActivityCount.mockResolvedValue({
            "event_count": 2,
            "ticket_count": 0,
            "organizer_count": 3
        });

        const successResponseObj = { ...successResponse };
        successResponseObj.response = response();
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await profileService.getUserActivityCount(userData, requestQuery);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle bad response', async () => {
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 124;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await profileService.getUserActivityCount(userData, { user_type: 0 });
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(124);
    });

    it('handle internal server response', async () => {
        ProfileModel.fetchCustomerActivityCount.mockRejectedValue(new Error('Internal Server Error'));
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await profileService.getUserActivityCount(userData, requestQuery);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });

});

// Created profileService function for get scanner profile.
describe('unit testing for profileService/scannerProfile', () => {

    // prepare requestData
    const req = { user: { 'user_id': 1 } }

    it('handle bad request for scanner user not found', async () => {

        await ProfileModel.fetchScannerProfile.mockResolvedValue(undefined);
        // prepare bad response
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 215
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await profileService.scannerProfile(req);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(215);
    });


    it('handle success response for get scanner profile detail ', async () => {
        await ProfileModel.fetchScannerProfile.mockResolvedValue({
            firstName: 'shikha',
            lastName: 'sharma',
            email: 'shikha@gmail.com',
            profileImage: 'https://passhubstorage.blob.core.windows.net/customer-profile-picture/3kqicglv2ckzpm.webp?sv=2023-11-03&st=2024-04-16T12%3A16%3A06Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=tiHyBo4blB17uKBtcOEM%2FFocloZGefrRBKIJP2XdPmM%3D',
        });
        // Mocking commonHelpers.prepareResponse to get success response code
        await commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        const result = await profileService.scannerProfile(req);
        expect(result).toHaveProperty('code');
        expect(result).toHaveProperty('status_code');
        expect(result.code).toBe(200);
    });


    it('handle internal server error response', async () => {
        await ProfileModel.fetchScannerProfile.mockRejectedValue(new Error('Internal Server Error'));
        // Mocking commonHelpers.prepareResponse to get internal server error response code
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await profileService.scannerProfile(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });

});

// Unit testing for profileService/deleteUserAccount
describe('unit testing for profileService/deleteUserAccount', () => {
    const req = { user: { 'user_id': 1, organization_id: 1 } };

    it('handle response if any event is running', async () => {
        DateTimeUtil.getCurrentDateTime.mockResolvedValue("2025-01-23 16:55:30");
        DateTimeUtil.changeFormat.mockResolvedValue("2025-01-23");
        ProfileModel.checkLiveEventExist.mockResolvedValue(true);
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.YOUR_EVENT_IS_RUNING_CANT_DELETE_ACCOUNT;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await profileService.deleteUserAccount(req);
        expect(result.code).toBe(responseCodeConstant.YOUR_EVENT_IS_RUNING_CANT_DELETE_ACCOUNT);
    });

    // Test case to handle success response
    it('handle success response for delete user account', async () => {
        DateTimeUtil.getCurrentDateTime.mockResolvedValue("2025-01-23 16:55:30");
        DateTimeUtil.changeFormat.mockResolvedValue("2025-01-23");
        ProfileModel.checkLiveEventExist.mockResolvedValue(false);
        ProfileModel.fetchUsersSessionList.mockResolvedValue([{ device_id: "DI123", app_type: 2 }]);
        ProfileModel.markAccountAsDeleted.mockResolvedValue(req);
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        const result = await profileService.deleteUserAccount(req);
        expect(result.code).toBe(responseCodeConstant.SUCCESS);
    });

    // Test case to handle internal server error response
    it('handle internal server error response', async () => {
        await ProfileModel.checkLiveEventExist.mockRejectedValue(new Error('Internal Server Error'));
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await profileService.deleteUserAccount(req);
        expect(result.code).toBe(responseCodeConstant.INTERNAL_ERROR);
    });
});

// unit testing for fetchLinkedSocialAccounts function
describe('unit testing for profileService/fetchLinkedSocialAccounts', () => {
    const userData = { user_id: 1 };

    it('handle success response', async () => {
        const responseData = await ProfileModel.fetchLinkedSocialAccounts.mockResolvedValue({ google: 0 })
        const successResponseObj = { ...successResponse };
        successResponseObj.response = await responseData();
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj)

        const result = await profileService.fetchLinkedSocialAccounts(userData);
        expect(result.status_code).toBe(200);
        expect(result.response).toHaveProperty('google');
    });

    it('handle internal server error response', async () => {
        await ProfileModel.fetchLinkedSocialAccounts.mockRejectedValue(new Error('Internal Server Error'))
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError)
        const result = await profileService.fetchLinkedSocialAccounts(userData);
        expect(result.code).toBe(500);
    });
});

// unit testing for updateOrganizerProfile function
describe('unit testing for profileService/updateOrganizerProfile', () => {
    const requestBody = { email: organizerSignupDetails.email, delete_gallery_img_id: '' },
        requestFiles = {},
        userData = { user_id: 1 };

    it('handle internal server error if profile updation failed', async () => {
        ProfileModel.isEmailAssignableToUser.mockResolvedValue(false);
        ProfileModel.fetchUserDetails.mockResolvedValue({ user_image_relative_path: null });
        ProfileModel.updateOrganizerProfile.mockResolvedValue(false);
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await profileService.updateOrganizerProfile(requestBody, requestFiles, userData);
        expect(result.code).toBe(responseCodeConstant.INTERNAL_ERROR);
    });

    it('handle internal server error from catch block', async () => {
        ProfileModel.isEmailAssignableToUser.mockRejectedValue(new Error('internal server error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await profileService.updateOrganizerProfile(requestBody, requestFiles, userData);
        expect(result.code).toBe(responseCodeConstant.INTERNAL_ERROR);
    });
});