const { resolveRecipients } = require('../../../../../services/notification/RecipientService');
const { renderTemplate } = require('../../../../../services/notification/TemplateRenderer');

const container = require('~/dependency'),
    NotificationGateway = container.resolve("NotificationGateway"),
    NotificationResultStore = container.resolve("NotificationResultStore"),
    NotificationLib = container.resolve("NotificationLib"),
    commonHelpers = container.resolve("commonHelpers"),
    logger = container.resolve("logger");

jest.mock('../../../../../services/notification/RecipientService');
jest.mock('../../../../../services/notification/TemplateRenderer');
jest.mock('../../../../../services/notification/NotificationResultStore');
jest.mock('../../../../../libraries/NotificationLib');
jest.mock('../../../../../helpers/commonHelpers');
jest.mock('../../../../../utils/logger');


describe('NotificationGateway - processNotification', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('should process notifications with multicast successfully', async () => {
        const notificationDefinition = {
            id: 'notif-1',
            templateName: 'template-1',
            v1: {
                sendMulticast: true,
                clickAction: 'action-url'
            }
        };
        const segments = ['segment1', 'segment2'];
        const version = 'v1';
        const payload = { additionalData: { referenceId: 'ref123' } };
        const pushContent = {
            title: 'New Event',
            body: 'Sample Body: New Event',
            additionalData: { referenceId: 'ref123' },
            segment: 'fav-org-2',
        }
        

        resolveRecipients.mockResolvedValue([
            { language: 'en', segment: 'fav-org-2', notificationEnable: 1, deviceToken: 'token1' },
            { language: 'en', segment: 'fav-org-2', notificationEnable: 1, deviceToken: 'token2' }
        ]);
        renderTemplate.mockResolvedValue('Sample Body: New Event');
        commonHelpers.encrypt.mockResolvedValue('encrypted-ref123');
        commonHelpers.generateUniqueID.mockResolvedValue('unique-id');
        // Mock the instance method preparePushContent
        jest.spyOn(NotificationGateway, 'preparePushContent').mockResolvedValue(pushContent);

        await NotificationGateway.processNotification(notificationDefinition, segments, version, payload);

        expect(resolveRecipients).toHaveBeenCalledWith(segments, undefined);
        expect(NotificationLib.sendMulticastNotification).toHaveBeenCalledWith(['token1', 'token2'], pushContent);
        expect(NotificationResultStore.insertNotificationResult).toHaveBeenCalledTimes(2);
        expect(logger.error).not.toHaveBeenCalled();
    });

    test('should process notifications with single notification successfully', async () => {
        const notificationDefinition = {
            id: 'notif-2',
            templateName: 'template-2',
            v1: { sendMulticast: false }
        };
        const segments = ['segment1'];
        const version = 'v1';
        const payload = { additionalData: {} };
        const pushContent = {
            title: 'New Event',
            body: 'Sample Body: New Event',
            additionalData: {},
            segment: 'fav-org-2',
        }

        resolveRecipients.mockResolvedValue([
            { language: 'en', segment: 'fav-org-2', notificationEnable: 1, deviceToken: 'token1' }
        ]);
        renderTemplate.mockResolvedValue('Sample Body: New Event');
        commonHelpers.generateUniqueID.mockResolvedValue('unique-id');
        // Mock the instance method preparePushContent
        jest.spyOn(NotificationGateway, 'preparePushContent').mockResolvedValue(pushContent);

        await NotificationGateway.processNotification(notificationDefinition, segments, version, payload);

        expect(resolveRecipients).toHaveBeenCalledWith(segments, undefined);
        expect(NotificationLib.sendSingleNotification).toHaveBeenCalledTimes(1);
        expect(NotificationLib.sendSingleNotification).toHaveBeenCalledWith('token1', pushContent);
        expect(NotificationResultStore.insertNotificationResult).toHaveBeenCalledTimes(1);
        expect(logger.error).not.toHaveBeenCalled();
    });

    test('should handle errors during notification processing', async () => {
        const notificationDefinition = {
            id: 'notif-3',
            templateName: 'template-3',
            v1: { sendMulticast: true }
        };
        const segments = ['segment1'];
        const version = 'v1';
        const payload = { additionalData: {} };

        resolveRecipients.mockRejectedValue(new Error('Failed to resolve recipients'));

        await expect(
            NotificationGateway.processNotification(notificationDefinition, segments, version, payload)
        ).rejects.toThrow('Error in processNotification error: Error: Failed to resolve recipients');

        expect(logger.error).toHaveBeenCalledWith(
            expect.stringContaining('Error in processNotification error')
        );
    });
});


describe('NotificationGateway - preparePushContent', () => {
    beforeEach(() => {
        jest.restoreAllMocks();
    });

    it('should return push content with additional data', async () => {
        const notificationLanguage = 'en';
        const templateVersionData = {
            templates: {
                en: {
                    push: {
                        title: 'New Event',
                        body: 'Sample Body: {{name}}',
                    },
                },
            },
        };
        const payload = { name: 'New Event', additionalData: {referenceId: 'ref123'} };
        const segment = 'fav-org-2';
        const segmentConfig = {
            'fav-org-2': {
                rawKey: 'testRawKey',
                createdAt: '2024-12-10 05:48:06'
            },
        };

        await renderTemplate.mockResolvedValueOnce('Sample Body: New Event');
        
        const result = await NotificationGateway.preparePushContent(
            notificationLanguage,
            templateVersionData,
            payload,
            segment,
            segmentConfig
        );

        expect(result).toEqual({
            title: 'New Event',
            body: 'Sample Body: New Event',
            additionalData: {
              referenceId: 'ref123',
              rawKey: 'testRawKey',
              createdAt: '2024-12-10 05:48:06',
              segment: 'fav-org-2'
            }
          });

        expect(renderTemplate).toHaveBeenCalledWith('Sample Body: {{name}}', payload);
    });

    it('should return push content with empty additionalData if not present in payload', async () => {
        const notificationLanguage = 'en';
        const templateVersionData = {
            templates: {
                en: {
                    push: {
                        title: 'New Event',
                        body: 'Sample Body: {{name}}',
                    },
                },
            },
        };
        const payload = { name: 'Jane Doe' }; // No additionalData in payload
        const segment = 'fav-org-2';
        const segmentConfig = {
            'fav-org-2': {
                rawKey: 'testRawKey',
                createdAt: '2024-12-10 05:48:06'
            },
        };

        renderTemplate.mockResolvedValueOnce('Sample Body: Jane Doe');

        const result = await NotificationGateway.preparePushContent(
            notificationLanguage,
            templateVersionData,
            payload,
            segment,
            segmentConfig
        );        

        expect(result).toEqual({
            title: 'New Event',
            body: 'Sample Body: Jane Doe',
            additionalData: {
                rawKey: 'testRawKey',
                createdAt: '2024-12-10 05:48:06',
                segment: 'fav-org-2',
            },
        });

        expect(renderTemplate).toHaveBeenCalledWith('Sample Body: {{name}}', payload);
    });
});

