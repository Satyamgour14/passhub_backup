require('dotenv').config();
const { resolveRecipients } = require('./RecipientService');
const { renderTemplate } = require('./TemplateRenderer');
import commonConstants from '~/constants/commonConstants';
import notificationConstants from '~/constants/notificationConstants';

class NotificationGateway {

    constructor({ NotificationLib, commonHelpers, logger, NotificationResultStore }) {
        this.NotificationLib = NotificationLib;
        this.commonHelpers = commonHelpers;
        this.logger = logger;
        this.NotificationResultStore = NotificationResultStore;
    }

    async processNotification(notificationDefinition, segments, version, payload) {
        try {
            const recipients = await resolveRecipients(segments, notificationDefinition.targetAppType);

            const segmentConfig = {};
            segments.forEach(async segment => {
                const maxTimestamp = 9999999999999; // A large enough value for timestamp inversion
                const originalTimestamp = new Date().getTime(); // Current timestamp
                const invertedTimestamp = (maxTimestamp - originalTimestamp).toString();
                const segmentConfigObj =  {
                    rowKey: invertedTimestamp,
                    createdAt: new Date().toISOString()
                };
                segmentConfig[segment] = segmentConfigObj;
            });

            const templateVersionData = notificationDefinition[version];

            let referenceId = null;
            if (payload.additionalData && payload.additionalData.referenceId) {
                referenceId = payload.additionalData.referenceId;
                payload.additionalData.referenceId = await this.commonHelpers.encrypt(referenceId);
                payload.additionalData.clickAction = templateVersionData.clickAction;
            }

            if (notificationDefinition[version].sendMulticast) {

                const groupedNotifications = Object.values(
                    recipients.reduce((acc, recipient) => {
                        if (recipient.notificationEnable === notificationConstants.NOTIFICATION_STATUS.ENABLE && recipient.deviceToken) {
                            
                            let templateLanguage = recipient.language;
                            if (!templateLanguage) templateLanguage = commonConstants.ALLOWED_LANGUAGES[0];

                            const groupKey = `${templateLanguage}-${recipient.segment}`;
                            const deviceToken = recipient.deviceToken;
                            if (!acc[groupKey]) {
                                acc[groupKey] = {
                                    segment: recipient.segment,
                                    language: templateLanguage,
                                    deviceTokens: []
                                };
                            }
                            if (!acc[groupKey].deviceTokens.includes(deviceToken)) {
                                acc[groupKey].deviceTokens.push(deviceToken);
                            }
                        }
                        return acc;
                    }, {})
                );
                await Promise.all(groupedNotifications.map(async (group) => {
                    let notificationLanguage = group.language;
                    const pushContent = await this.preparePushContent(notificationLanguage, templateVersionData, payload, group.segment, segmentConfig);

                    await this.NotificationLib.sendMulticastNotification(group.deviceTokens, pushContent);
                }));

            } else {
                await Promise.all(recipients.map(async (recipient) => {
                    let templateLanguage = recipient.language;
                    if (!templateLanguage) templateLanguage = commonConstants.ALLOWED_LANGUAGES[0];

                    if (recipient.notificationEnable === notificationConstants.NOTIFICATION_STATUS.ENABLE && recipient.deviceToken) {

                        const pushContent = await this.preparePushContent(templateLanguage, templateVersionData, payload, recipient.segment, segmentConfig);

                        await this.NotificationLib.sendSingleNotification(recipient.deviceToken, pushContent);
                    }
                }));
            }

            // insert data for each segment
            segments.forEach(async segment => {
                const guid = await this.commonHelpers.generateUniqueID();
                const result = {
                    partitionKey: process.env.NOTIFICATION_RESULT_PARTITION_KEY,
                    rowKey: segmentConfig[segment].rowKey,
                    id: guid,
                    notificationDefinationId: notificationDefinition.id,
                    templateName: notificationDefinition.templateName,
                    version: version,
                    segments: segment,
                    payload: JSON.stringify(payload),
                    deliveryTime: segmentConfig[segment].createdAt
                };
                await this.NotificationResultStore.insertNotificationResult(result, notificationConstants.AZURE_DATA_TABLES.NOTIFICATION_RESULTS);
            });
        } catch (error) {
            this.logger.error(`Error in processNotification error: ${error}`);
            throw new Error(`Error in processNotification error: ${error}`);
        }
    }

    async preparePushContent(notificationLanguage, templateVersionData, payload, segment, segmentConfig) {
        const notificationTemplate = templateVersionData.templates[notificationLanguage];

        const pushTitle = notificationTemplate.push.title;
        const pushBody = await renderTemplate(notificationTemplate.push.body, payload);

        let pushContent = {
            title: pushTitle,
            body: pushBody,
        }

        if (payload.additionalData) {
            pushContent.additionalData = payload.additionalData;
        }else{
            pushContent.additionalData = {};
        }

        let segmentConfigObj = segmentConfig[segment];
        segmentConfigObj.segment = segment;
        pushContent.additionalData = { ...pushContent.additionalData, ...segmentConfigObj };

        return pushContent;
    }
}

module.exports = NotificationGateway;