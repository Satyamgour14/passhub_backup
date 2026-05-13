import path from "path";
import { LocalStorage } from "node-localstorage";

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError,
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')).badRequestResponse;

// import the dependency
const container = require('~/dependency'),
    notificationService = container.resolve("notificationService"),
    notificationModel = container.resolve("notificationModel"),
    SegmentModel = container.resolve("SegmentModel"),
    NotificationResultStore = container.resolve("NotificationResultStore"),
    commonHelpers = container.resolve("commonHelpers");

jest.mock('../../../../../modules/v1/notification/models/notificationModel');
jest.mock('../../../../../helpers/commonHelpers');
jest.mock('../../../../../utils/logger');
jest.mock('../../../../../services/notification/NotificationResultStore');
jest.mock('../../../../../models/SegmentModel');


describe('unit testing for notificationService/fetchNotificationList', () => {
    // prepare requestData
    const userData = {user_id:1, app_type:1}, 
        reqQuery = {fetchType:0, rowKey:'', continuationToken: undefined},
        notificationList = [
            {
                rowKey: '8267288379426', 
                templateName: 'fav-org-new-event', 
                version: 'v1', 
                segments: 'fav-org-1',
                payload: '{"organizerId":1,"eventName":"X-event","notificationImageUrl":"https://passhubstorage.blob.core.windows.net/organizer-event-cover-images/fhcr1dpgm3zvqn26.webp?sv=2024-05-04&st=2024-11-27T12%3A46%3A26Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=g5yEm4Fa7KtlzWhAb7hsJjaoWnUzAVltXSOAj84H8O0%3D","additionalData":{"referenceId":"lejRej","clickAction":"EventDetailsScreen-id"}}',
                timestamp: '2024-11-27T12:47:07.5904967Z'
            },
            {
                rowKey: '8267255871431', 
                templateName: 'fav-org-new-event', 
                version: 'v1', 
                segments: 'fav-org-1',
                payload: '{"organizerId":1,"eventName":"Z-event","notificationImageUrl":"https://passhubstorage.blob.core.windows.net/organizer-event-cover-images/fhcr1dpgm3zvqn26.webp?sv=2024-05-04&st=2024-11-27T12%3A46%3A26Z&se=9999-12-31T00%3A00%3A00Z&sr=b&sp=rd&sig=g5yEm4Fa7KtlzWhAb7hsJjaoWnUzAVltXSOAj84H8O0%3D","additionalData":{"referenceId":"lejRej","clickAction":"EventDetailsScreen-id"}}',
                timestamp: '2024-11-25T12:21:08.4314998Z'
            }
        ];

    it('handle success response', async () => {
        await SegmentModel.fetchUserSegments.mockResolvedValue([{segment: 'fav-org-2', notificationReadStatus: null}]);
        const notificationData = await NotificationResultStore.fetchNotifications.mockResolvedValue({
            notifications: notificationList
        });        

        let responseObj = {...successResponse};
        responseObj.response = {notificationList: await notificationData()};
        await commonHelpers.prepareResponse.mockResolvedValue(responseObj);
        
        const result = await notificationService.fetchNotificationList(userData, reqQuery, apiHeader);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle internal server error response', async () => {
        await SegmentModel.fetchUserSegments.mockRejectedValue(new Error('Internal Server Error'));
        await NotificationResultStore.fetchNotifications.mockRejectedValue(new Error('Internal Server Error'));        

        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await notificationService.fetchNotificationList(userData, reqQuery, apiHeader);

        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});


describe('unit testing for notificationService/updateNotificationReadStatus', () => {
    const userData = {user_id:1}, 
        requestBody = {rowKey: 8267288379426, createdAt: '2024-11-27T12:47:07.5904967Z', segment: 'fav-org-1'};

    it('handle success response', async () => {
        notificationModel.fetchNotificationReadStatus.mockResolvedValue({notificationReadStatus: null});
        notificationModel.updateNotificationReadStatus.mockResolvedValue(true);
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        const result = await notificationService.updateNotificationReadStatus(userData, requestBody);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });


    it('handle internal server error response', async () => {
        await notificationModel.fetchNotificationReadStatus.mockResolvedValue({notificationReadStatus: null});
        await notificationModel.updateNotificationReadStatus.mockResolvedValue(false);
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await notificationService.updateNotificationReadStatus(userData, requestBody);
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
    
});