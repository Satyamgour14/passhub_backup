import path from "path";
import { LocalStorage } from "node-localstorage";
import responseCodeConstant from '~/constants/responseCodeConstant';

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;


// import the dependency
const container = require('~/dependency'),
    organizerService = container.resolve("organizerService"),
    organizerModel = container.resolve("organizerModel"),
    commonHelpers = container.resolve("commonHelpers");

jest.mock('../../../../../modules/v1/organizer/models/OrganizerModel');
jest.mock('../../../../../helpers/commonHelpers');

// unit test cases for organizerDetails service function. 
describe('unit testing for organizerService/organizerDetails', () => {
    const req = { user: { user_id: "lejRej" }, params: {organizer_id: 2} };

    it('handle bad response if data not exist for organizerId', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await organizerModel.fetchOrganizerData.mockResolvedValue(false);
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.INVALID_ORGANIZER_ID;

        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await organizerService.organizerDetails(req);
        expect(result.code).toBe(responseCodeConstant.INVALID_ORGANIZER_ID);
    });

    it('handle success response', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await organizerModel.fetchOrganizerData.mockResolvedValue({
            "organizer_id": 2,
            "organization_id": 1,
            "organizer_picture": null
        });

        await commonHelpers.encrypt.mockResolvedValue("mbk5ez");
        await commonHelpers.encrypt.mockResolvedValue("lejRej");
        await organizerModel.fetchGalleryImages.mockResolvedValue([{gallery_image: "https://passhub.com/image?url=https%3A%2F%2Fpasshubstorage.blob.core.windows.net%2Forganizer-profile-picture%2Fp3sfe33em373x1br.webp"}]);

        const successResponseObj = { ...successResponse };
        successResponseObj.response = {
            "organizer_id": "mbk5ez", 
            "organization_name": "Test Event", 
            "events_count": 5
        };
        await commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await organizerService.organizerDetails(req);
        expect(result.code).toBe(responseCodeConstant.SUCCESS);
    });

    it('handle internal server error', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await organizerModel.fetchOrganizerData.mockRejectedValue(new Error('Internal Server Error'));
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await organizerService.organizerDetails(req);
        expect(result.code).toBe(responseCodeConstant.INTERNAL_ERROR);
    });
});