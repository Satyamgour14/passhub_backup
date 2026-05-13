// import the dependency
import path from "path";
import { LocalStorage } from "node-localstorage";

// import the dependency
const container = require('~/dependency'),
    searchService = container.resolve("searchService"),
    SearchModel = container.resolve("SearchModel"),
    commonHelpers = container.resolve("commonHelpers");

jest.mock('../../../../../modules/v1/search/models/SearchModel');
jest.mock('../../../../../helpers/commonHelpers');
jest.mock('../../../../../utils/logger');

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

const commonOrganizerList = [{
    "id": "xbojag",
    "first_name": "Shubham",
    "last_name": "singh",
    "organization_name": "PM yojna",
    "favourite_status": 1,
    "favourites_count": 1,
    "user_image_relative_path": "https://passhubstorage.blob.core.windows.net/organizer-profile-picture/6bqtfwlrgdfqrg.webp?sv=2023-11-03&st=2024-01-16T13%3A10%3A00Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=QiRgIAP7K8s2%2BO8ZYeDstgGmLpCwwl6JcFtLN3XI2dA%3D",
    "distance": 5.23
}]
const commonEventList = [
    {
        "id": "xbojag",
        "event_name": "2 Day world cup 2024",
        "event_type": 1,
        "start_date": "2024-03-02",
        "end_date": "2024-03-02",
        "tickets_booking_percentage": 3.9286,
        "address": "LIG Colony, Indore",
        "favourite_status": 1,
        "min_price": 500,
        "max_price": 1500,
        "cover_image": "https://passhubstorage.blob.core.windows.net/organizer-event-cover-images/6bqbvzlrkb2pg7.webp?sv=2023-11-03&st=2024-01-19T07%3A14%3A56Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=RMo%2Bnxhm5EIpV5t8OZzwcCDKDV%2BBo36qo96JcbkL3co%3D",
        "distance": 4.26
    }
]

// Created searchService function for searchOrganizer.
describe('unit testing for searchService/searchOrganizer', () => {
    // prepare requestData
    const req = { query: { 'fetchOrganizerType': '' }, user: { 'user_id': 1 } }

    it('handle search organizers default success response', async () => {

        // Mock the behavior of searchService.searchOrganizer to return event details.
        await SearchModel.fetchlatLong.mockResolvedValue({
            "latitude": 45.100455,
            "longitude": 75.254484
        });


        await SearchModel.fetchPopularOrganizerData.mockResolvedValue({
            'id': 1
        });

        await SearchModel.fetchNewTrendingOrganizerData.mockResolvedValue({
            'id': 1
        });

        await SearchModel.fetchNewOrganizerData.mockResolvedValue({
            'id': 1
        });

        // Mocking commonHelpers.prepareResponse to get success response code
        await commonHelpers.prepareResponse.mockResolvedValue({
            "code": 200,
            "data": {
                "popular_organizers": {
                    "organizer_list": commonOrganizerList
                },
                "new_trending_organizers": {
                    "organizer_list": commonOrganizerList
                },
                "new_organizers": {
                    "organizer_list": commonOrganizerList
                }
            }
        });

        const result = await searchService.searchOrganizer(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('data');
        expect(result.data).toHaveProperty('popular_organizers');
        expect(result.data.popular_organizers).toHaveProperty('organizer_list');
        expect(result.data).toHaveProperty('new_trending_organizers');
        expect(result.data.new_trending_organizers).toHaveProperty('organizer_list');
        expect(result.data).toHaveProperty('new_organizers');
        expect(result.data.new_organizers).toHaveProperty('organizer_list');
    });

    it('handle search organizers fetchPopularOrganizers success response', async () => {
        // prepare requestData
        const req = { query: { 'fetchOrganizerType': '1' }, user: { 'user_id': 1 } }

        // Mock the behavior of searchService.searchOrganizer to return event details.
        await SearchModel.fetchlatLong.mockResolvedValue({
            "latitude": 45.100455,
            "longitude": 75.254484
        });

        await SearchModel.fetchPopularOrganizerData.mockResolvedValue({
            'id': 1
        });

        // Mocking commonHelpers.prepareResponse to get success response code
        await commonHelpers.prepareResponse.mockResolvedValue({
            "code": 200,
            "data": {
                "loadMore": false,
                "popular_organizers": {
                    "organizer_list": commonOrganizerList
                }
            }
        });

        const result = await searchService.searchOrganizer(req);

        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('data');
        expect(result.data).toHaveProperty('popular_organizers');
        expect(result.data.popular_organizers).toHaveProperty('organizer_list');
    });

    it('handle search organizers fetchNewTrendingOrganizer success response', async () => {
        // prepare requestData
        const req = { query: { 'fetchOrganizerType': '2' }, user: { 'user_id': 1 } }
        // Mock the behavior of searchService.searchOrganizer to return event details.
        await SearchModel.fetchlatLong.mockResolvedValue({
            "latitude": 45.100455,
            "longitude": 75.254484
        });


        await SearchModel.fetchNewTrendingOrganizerData.mockResolvedValue([{
            'id': 1,
            'user_image_relative_path': '6bqdo5lp6nktvu2.webp'
        }]);

        // Mocking commonHelpers.prepareResponse to get success response code
        await commonHelpers.prepareResponse.mockResolvedValue({
            "status_code": 200,
            "code": 200,
            "data": {
                "loadMore": false,
                "new_trending_organizers": {
                    "organizer_list": commonOrganizerList
                }
            }
        });

        const result = await searchService.searchOrganizer(req);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('data');
        expect(result.data).toHaveProperty('new_trending_organizers');
        expect(result.data.new_trending_organizers).toHaveProperty('organizer_list');
    });

    it('handle search organizers fetchNewOrganizer success response', async () => {
        // prepare requestData
        const req = { query: { 'fetchOrganizerType': '3' }, user: { 'user_id': 1 } }

        // Mock the behavior of searchService.searchOrganizer to return event details.
        await SearchModel.fetchlatLong.mockResolvedValue({
            "latitude": 45.100455,
            "longitude": 75.254484
        });

        await SearchModel.fetchNewOrganizerData.mockResolvedValue([{
            'id': 1,
            'user_image_relative_path': '6bqdo5lp6nktvu3.webp'
        }]);

        commonHelpers.encrypt.mockResolvedValue('lejRej');

        // Mocking commonHelpers.prepareResponse to get success response code
        await commonHelpers.prepareResponse.mockResolvedValue({
            "status_code": 200,
            "code": 200,
            "data": {
                "loadMore": false,
                "new_organizers": {
                    "organizer_list": commonOrganizerList
                }
            }
        });

        const result = await searchService.searchOrganizer(req);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('data');
        expect(result.data).toHaveProperty('new_organizers');
        expect(result.data.new_organizers).toHaveProperty('organizer_list');
    });

    it('handle error received in catch block', async () => {
        // Mock the behavior of AuthModelObj to return user data
        await SearchModel.fetchPopularOrganizerData.mockRejectedValue(new Error('Internal Server Error'));
        await SearchModel.fetchNewTrendingOrganizerData.mockRejectedValue(new Error('Internal Server Error'));
        await SearchModel.fetchNewOrganizerData.mockRejectedValue(new Error('Internal Server Error'));

        commonHelpers.prepareResponse.mockResolvedValue(500);

        const result = await searchService.searchOrganizer(req);
        expect(result).toBe(500);
    });
});

// Created searchService function for searchEvents.
describe('unit testing for searchService/searchEvents', () => {
    // prepare requestData
    const req = { query: { 'fetchEventType': '' }, user: { 'user_id': 1 } }

    it('handle search events fetchTrendingEvents success response', async () => {

        await SearchModel.fetchlatLong.mockResolvedValue({'latitude': 22.752154, 'longitude': 75.998354})

        await SearchModel.searchEvent.mockResolvedValue(commonEventList);

        // Mocking commonHelpers.prepareResponse to get success response code
        await commonHelpers.prepareResponse.mockResolvedValue({
            "code": 200,
            "data": {
                "loadMore": false,
                "event_list": commonEventList
            }
        });

        const result = await searchService.searchEvents(req);
        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('data');
        expect(result.data).toHaveProperty('event_list');
    });

    it('handle search organizers fetchNearbyEvents success response', async () => {
        // prepare requestData
        const req = { query: { 'fetchOrganizerType': '1' }, user: { 'user_id': 1 } }

        await SearchModel.fetchlatLong.mockResolvedValue({'latitude': 22.752154, 'longitude': 75.998354})

        await SearchModel.searchEvent.mockResolvedValue(commonEventList);

        // Mocking commonHelpers.prepareResponse to get success response code
        await commonHelpers.prepareResponse.mockResolvedValue({
            "code": 200,
            "data": {
                "loadMore": false,
                "event_list": commonEventList
            }
        });

        const result = await searchService.searchEvents(req);

        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('data');
        expect(result.data).toHaveProperty('event_list');
    });

    it('handle search organizers fetchBasedOnBookingEvents success response', async () => {
        // prepare requestData
        const req = { query: { 'fetchOrganizerType': '2' }, user: { 'user_id': 1 } }

        await SearchModel.fetchlatLong.mockResolvedValue({'latitude': 22.752154, 'longitude': 75.998354})

        await SearchModel.searchEvent.mockResolvedValue(commonEventList);

        // Mocking commonHelpers.prepareResponse to get success response code
        await commonHelpers.prepareResponse.mockResolvedValue({
            "code": 200,
            "data": {
                "loadMore": false,
                "event_list": commonEventList
            }
        });

        const result = await searchService.searchEvents(req);

        expect(result).toHaveProperty('code');
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('data');
        expect(result.data).toHaveProperty('event_list');
    });

    it('handle internal server error', async () => {
        // Mock the behavior of SearchModel to return user data
        await SearchModel.fetchTrendingEventsData.mockRejectedValue(new Error('Internal Server Error'));
        await SearchModel.fetchNearbyEventsData.mockRejectedValue(new Error('Internal Server Error'));
        await SearchModel.fetchBasedOnBookingEventsData.mockRejectedValue(new Error('Internal Server Error'));

        commonHelpers.prepareResponse.mockResolvedValue(500);

        const result = await searchService.searchEvents(req);
        expect(result).toBe(500);
    });


    // prepare request data for bad response
    const badRequest = {
        query : {
            start_date : "2030-04-05 06:38:13",
            end_date : "2030-04-01 06:38:13",
            distance_from: "0",
            distance_to: "20"
        },
        user: { 'user_id': 1 }
    };

    it('handle bad response if start date is invalid', async () => {
        // prepare request data for bad response
        const request = { ...badRequest } 
            request.query.start_date = "2023-04-05 06:38:13";
            request.query.end_date = "2023-04-01 06:38:13";

        // Mock the behavior of searchService.searchOrganizer to return event details.
        await SearchModel.fetchlatLong.mockResolvedValue({
            "latitude": 45.100455,
            "longitude": 75.254484
        });

        // prepare bad response
        const badRequestResponseObj = {...badRequestResponse};
        badRequestResponseObj.code = 136

        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await searchService.searchEvents(badRequest);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(136);
    })

    it('handle bad response if end date is invalid', async () => {
        // prepare request data for bad response
        const request = { ...badRequest } 
            request.query.start_date = "2028-04-05 06:38:13";
            request.query.end_date = "2028-04-01 06:38:13";

        // Mock the behavior of searchService.searchOrganizer to return event details.
        await SearchModel.fetchlatLong.mockResolvedValue({
            "latitude": 45.100455,
            "longitude": 75.254484
        });

        // prepare bad response
        const badRequestResponseObj = {...badRequestResponse};
        badRequestResponseObj.code = 137

        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await searchService.searchEvents(request);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(137);
    })

    it('handle bad response if invalid latitude-longitude', async () => {
        // prepare request data for bad response
        const request = { ...badRequest } 
            request.query.distance_from = 10;
            request.query.distance_to = 5;

        // Mock the behavior of searchService.searchOrganizer to return event details.
        await SearchModel.fetchlatLong.mockResolvedValue({
            "latitude": 45.100455,
            "longitude": 75.254484
        });

        // prepare bad response
        const badRequestResponseObj = {...badRequestResponse};
        badRequestResponseObj.code = 161

        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await searchService.searchEvents(request);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(161);
    })
});