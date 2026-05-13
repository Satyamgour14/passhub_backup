// import the dependency
import path from "path";
import commonConstants from '~/constants/commonConstants';
import { LocalStorage } from "node-localstorage";

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;


const container = require('~/dependency'),
    staffService = container.resolve("staffService"),
    staffModel = container.resolve("staffModel"),
    commonHelpers = container.resolve("commonHelpers"),
    Email = container.resolve("Email");

jest.mock('../../../../../modules/v1/organizerStaff/models/staffModel');
jest.mock('../../../../../helpers/commonHelpers');
jest.mock('../../../../../libraries/Email');
jest.mock('../../../../../utils/DateTimeUtil');

let userData = {
    organization_id: 1,
    user_id: 1
}


describe('unit testing for staffService/addStaffMemberService', () => {

    // prepare request body
    let requestBody = {
        name: 'scanner user',
        email: 'user.scanner@gmail.com',
        user_role: commonConstants.STAFF_ROLE.SCANNER,
        status: commonConstants.STAFF_INVITATION_STATUS.RETURN_ENCRYPT_DATA,
        skip_email_send: 1
    },
        requestFiles = null;

    it('handle encrypt data get successfully', async () => {

        await staffModel.checkEmailExistence.mockResolvedValue(undefined);
        await commonHelpers.generateUniqueID.mockResolvedValue('uniqueId123');
        await staffModel.insertStaffMember.mockResolvedValue(2);
        await commonHelpers.customEncrypt.mockResolvedValue('7e9ffb03bda3f03e4096e37d8171d6140fcd790136d58c7d75316c7fa0a5034059461370885fb50797a74f4839e532dfe157e9c185e1e4076499651fb5f954b02d2b0670d215fb79c0246316d3571a9256ffe2d54f2197ca7e5a953ca41f0e75019b69252c85fac8291c81ab0735aba7c449eaf8d8de706e8f268173a9154200');

        // prepare response data
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        const result = await staffService.createStaffMember(requestBody, requestFiles, userData);
        // verify result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle invitation mail send failed response', async () => {
        await staffModel.checkEmailExistence.mockResolvedValue(undefined);
        await commonHelpers.generateUniqueID.mockResolvedValue('uniqueId123');
        await staffModel.insertStaffMember.mockResolvedValue(2);
        await commonHelpers.customEncrypt.mockResolvedValue('7e9ffb03bda3f03e4096e37d8171d6140fcd790136d58c7d75316c7fa0a5034059461370885fb50797a74f4839e532dfe157e9c185e1e4076499651fb5f954b02d2b0670d215fb79c0246316d3571a9256ffe2d54f2197ca7e5a953ca41f0e75019b69252c85fac8291c81ab0735aba7c449eaf8d8de706e8f268173a9154200');
        await Email.sendEmail.mockResolvedValue({ status: false });
        await staffModel.removeStaffMember.mockResolvedValue(true);

        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 123;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await staffService.createStaffMember(requestBody, requestFiles, userData);
        // verify result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(123);
    });


    it('handle error received in catch block', async () => {
        await staffModel.checkEmailExistence.mockRejectedValue(new Error('Internal Server Error'));
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError)

        const result = await staffService.createStaffMember(requestBody, requestFiles, userData);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});


describe('unit testing for staffService/getStaffList', () => {
    const requestQuery = {}
    const staffListArray = [
        {
            "staff_id": "2",
            "invited_email": "devide@mailinator.com",
            "role": 1,
            "signup_status": 1,
            "user_id": "3",
            "user_email": "devide@mailinator.com",
            "user_image": "https://passhubstorage.blob.core.windows.net/organizer-profile-picture/31atc1fnhlr99a26g.webp?sv=2023-11-03&st=2024-01-11T13%3A39%3A11Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=G9AdC2YSprZ%2FEvLOf4vI1CnmBsfweGhghqi%2BpGnzbLw%3D"
        }
    ]

    it('handle success respose', async () => {

        const stafflist = await staffModel.fetchStaffList.mockResolvedValue(staffListArray);

        const successResponseObj = { ...successResponse };
        successResponseObj.response = {
            'staffList': await stafflist()
        }
        await commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await staffService.getStaffList(requestQuery, userData);
        // verify result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result.response).toHaveProperty('staffList');
    });


    it('handle error received in catch block', async () => {
        await staffModel.fetchStaffList.mockRejectedValue(new Error('Internal Server Error'));
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError)

        const result = await staffService.getStaffList(requestQuery, userData);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});


describe('unit testing for staffService/removeStaffMember', () => {
    const requestParam = { staff_id: 'nel5aK' }

    it('handle success respose when staff deleted permanently', async () => {
        await commonHelpers.decrypt.mockResolvedValue(2);
        await staffModel.fetchStaffMemberDetails.mockResolvedValue({
            member_user_id: null
        });
        await staffModel.removeStaffMember.mockResolvedValue(true);
        await commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        const result = await staffService.removeStaffMember(requestParam, userData);
        // verify result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle error received in catch block', async () => {
        await staffModel.fetchStaffMemberDetails.mockRejectedValue(new Error('Internal Server Error'));
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError)

        const result = await staffService.removeStaffMember(requestParam, userData);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});


describe('unit testing for staffService/updateStaffRole', () => {
    const requestParam = { staff_id: 'nel5aK' },
        requestBody = { user_role: commonConstants.STAFF_ROLE.EVENT_MANAGER };

    it('handle success respose', async () => {
        await commonHelpers.decrypt.mockResolvedValue(2);
        await staffModel.fetchStaffMemberDetails.mockResolvedValue({
            organization_id: 1,
            member_user_id: 3
        });
        await staffModel.fetchStaffMemberSessions.mockResolvedValue([]);

        await staffModel.updateStaffMemberRole.mockResolvedValue(true);
        await commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        const result = await staffService.updateStaffRole(requestBody, requestParam, userData);
        // verify result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle bad resonse user role updation failed', async () => {
        await commonHelpers.decrypt.mockResolvedValue(2);

        await staffModel.fetchStaffMemberDetails.mockResolvedValue(undefined);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 167;

        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await staffService.updateStaffRole(requestBody, requestParam, userData);
        // verify result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(167);
    });


    it('handle bad resonse when organizetion id not match', async () => {
        await commonHelpers.decrypt.mockResolvedValue(2);

        await staffModel.fetchStaffMemberDetails.mockResolvedValue({
            organization_id: 2,
            member_user_id: 3
        });

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = 193;

        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await staffService.updateStaffRole(requestBody, requestParam, userData);
        // verify result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(193);
    });


    it('handle error received in catch block', async () => {
        await staffModel.fetchStaffMemberDetails.mockRejectedValue(new Error('Internal Server Error'));
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError)

        const result = await staffService.updateStaffRole(requestBody, requestParam, userData);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});