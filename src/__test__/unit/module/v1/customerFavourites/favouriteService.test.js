import path from "path";
import { LocalStorage } from "node-localstorage";
import commonConstants from "~/constants/commonConstants";

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    customerService = container.resolve("customerService"),
    customerModel = container.resolve("customerModel"),
    commonHelpers = container.resolve("commonHelpers");

jest.mock('../../../../../modules/v1/customer/models/CustomerModel');
jest.mock('../../../../../helpers/commonHelpers');
jest.mock('../../../../../utils/logger');

// Created customerService function for changeFavouriteStatus.
describe('unit testing for customerService/changeFavouriteStatus', () => {
    // prepare requestData
    let req = { body: { 'object_id': 'lejRej', 'object_type': commonConstants.EVENT.OBJECT_TYPE.EVENT } }

    it('handle change event favourite status success response', async () => {
        await customerModel.validateEventId.mockResolvedValue(true);
        await customerModel.setUnsetFavoriteStatus.mockResolvedValue(1);

        // Mocking commonHelpers.prepareResponse to get success response code
        await commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        const result = await customerService.changeFavouriteStatus(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
    });

    it('handle change organizer favourite status success response', async () => {
        req.body.object_type = commonConstants.EVENT.OBJECT_TYPE.ORGANIZER;

        await customerModel.validateOrganizerId.mockResolvedValue(true);
        await customerModel.setUnsetFavoriteStatus.mockResolvedValue(1);

        await customerModel.setUnsetFavoriteStatus.mockResolvedValue(1);

        // Mocking commonHelpers.prepareResponse to get success response code
        await commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        const result = await customerService.changeFavouriteStatus(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
    });

    it('handle error received in catch block', async () => {

        await customerModel.validateOrganizerId.mockRejectedValue(new Error('Internal Server Error'));
        await customerModel.setUnsetFavoriteStatus.mockRejectedValue(new Error('Internal Server Error'));

        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await customerService.changeFavouriteStatus(req);
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(500);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});

// Created customerService function for eventsOrganizersFavouriteList.
describe('unit testing for customerService/eventsOrganizersFavouriteList', () => {

    it('handle favourite event list success response', async () => {

        await customerModel.fetchFavouriteOrganizers.mockResolvedValue(1);

        const fetchFavouriteEvents = await customerModel.fetchFavouriteEvents.mockResolvedValue({
            "event_list": [
                {
                    "event_id": "vbmOeY",
                    "event_name": "1 Day world cup 2024",
                    "event_type": 1,
                    "start_date": "2024-03-01",
                    "end_date": "2024-03-01",
                    "address": "MR-9 square",
                    "favourite_status": 1,
                    "min_price": 500,
                    "max_price": 1500,
                    "cover_image": "https://passhubstorage.blob.core.windows.net/organizer-event-cover-images/6bqbvzlrkaxscl.webp?sv=2023-11-03&st=2024-01-19T07%3A11%3A13Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=2OFdDQ%2Fn1p2A4D%2FGma%2FOmpPC%2FA04qbQ1EfGbEW74%2F2k%3D"
                }
            ]
        });

        const response = {
            "event_list": await fetchFavouriteEvents()
        }

        const successResponseObj = { ...successResponse };
        successResponseObj.data = response;

        // Mocking commonHelpers.prepareResponse to get success response code
        await commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await customerService.eventsOrganizersFavouriteList();

        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('data');
        expect(result.data).toHaveProperty('event_list');
    });

    it('handle favourite organizer list success response', async () => {

        const fetchFavouriteOrganizers = await customerModel.fetchFavouriteOrganizers.mockResolvedValue([{
            "organizer_id": "xbojag",
            "first_name": "Shubham",
            "last_name": "singh",
            "organization_name": "PM yojna",
            "favourite_status": 1,
            "user_image_relative_path": "https://passhubstorage.blob.core.windows.net/organizer-profile-picture/6bqtfwlrgdfqrg.webp?sv=2023-11-03&st=2024-01-16T13%3A10%3A00Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=QiRgIAP7K8s2%2BO8ZYeDstgGmLpCwwl6JcFtLN3XI2dA%3D"
        }]);

        const response = {
            "loadMore": false,
            "organizer_list": await fetchFavouriteOrganizers()
        }

        const successResponseObj = { ...successResponse };
        successResponseObj.data = response;


        // Mocking commonHelpers.prepareResponse to get success response code
        await commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await customerService.eventsOrganizersFavouriteList();
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('data');
        expect(result.data).toHaveProperty('loadMore');
        expect(result.data).toHaveProperty('organizer_list');
    });

    it('handle error received in catch block', async () => {

        await customerModel.fetchFavouriteOrganizers.mockRejectedValue(new Error('Internal Server Error'));
        await customerModel.fetchFavouriteEvents.mockRejectedValue(new Error('Internal Server Error'));
        await customerModel.fetchFavouriteOrganizers.mockRejectedValue(new Error('Internal Server Error'));

        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await customerService.eventsOrganizersFavouriteList();
        expect(result).toHaveProperty('status_code');
        expect(result.status_code).toBe(500);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(500);
    });
});