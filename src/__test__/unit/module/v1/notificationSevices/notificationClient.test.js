const { sendMessageToQueue } = require('~/config/azureQueueConfig');
const { validatePayload } = require('~/services/notification/PayloadValidator');
import notificationConstants from '~/constants/notificationConstants';

// import the dependency
const container = require('~/dependency'),
    NotificationClient = container.resolve("NotificationClient"),
    logger = container.resolve("logger");

// mock dependancy
jest.mock('../../../../../config/azureQueueConfig');
jest.mock('../../../../../services/notification/PayloadValidator');
jest.mock('../../../../../utils/logger');


// prepare parameters
const segments = [],
    notificationTypeObj = { ID: '123', TEMPLATE_NAME: 'TestTemplate' },
    version = 'v1',
    payload = {},
    recipientOverride = null;

describe('NotificationClient - sendNotification', () => {

    it('should validate payload and send message to the queue when payload is valid', async () => {

        validatePayload.mockResolvedValue(true);
        sendMessageToQueue.mockResolvedValue(true);

        await NotificationClient.sendNotification(segments, notificationTypeObj, version, payload, recipientOverride);
        expect(validatePayload).toHaveBeenCalledWith(notificationTypeObj.TEMPLATE_NAME, version, payload);
        expect(logger.error).not.toHaveBeenCalled();
        expect(sendMessageToQueue).toHaveBeenCalledWith(
            notificationConstants.NOTIFICATION_QUEUE_NAME,
            JSON.stringify({
                id: notificationTypeObj.ID,
                templateName: notificationTypeObj.TEMPLATE_NAME,
                segments,
                version,
                payload,
                recipientOverride,
            })
        );
        
    });

    it('should log an error when payload validation fails', async () => {
        validatePayload.mockResolvedValue(false);

        await NotificationClient.sendNotification(segments, notificationTypeObj, version, payload);
        expect(validatePayload).toHaveBeenCalledWith(notificationTypeObj.TEMPLATE_NAME, version, payload);
    });

    it('should log an error if sendMessageToQueue throws an error', async () => {
        validatePayload.mockResolvedValue(true);
        sendMessageToQueue.mockRejectedValue(new Error('Queue error'));

        await NotificationClient.sendNotification(segments, notificationTypeObj, version, payload);

        expect(validatePayload).toHaveBeenCalledWith(notificationTypeObj.TEMPLATE_NAME, version, payload);
        expect(sendMessageToQueue).toHaveBeenCalled();
        expect(logger.error).toHaveBeenCalled();
    });   
});