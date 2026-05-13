const { sendMessageToQueue } = require('~/config/azureQueueConfig');
import notificationConstants from "~/constants/notificationConstants";
const { validatePayload } = require('./PayloadValidator');

class NotificationClient {

    constructor({ logger, NotificationLib, environment }) {
        this.logger = logger;
        this.NotificationLib = NotificationLib;
        this.environment = environment;
    }

    /**
     * the param id is having notification type string
     * @param {String} id 
     * @param {Object} payload 
     * @param {*} recipientOverride 
     */
    async sendNotification(segments, notificationTypeObj, version, payload, recipientOverride = null) {
        try {
            if (this.environment === 'test') {
                return false;
            }
            const id = notificationTypeObj.ID;
            const templateName = notificationTypeObj.TEMPLATE_NAME;
            const isValidPayload = await validatePayload(templateName, version, payload);

            if (!isValidPayload) {
                this.logger.error(`Notification payload for id ${templateName} is not sufficient`);
            }

            const message = {
                id,
                templateName,
                segments,
                version,
                payload,
                recipientOverride
            };

            await sendMessageToQueue(notificationConstants.NOTIFICATION_QUEUE_NAME, JSON.stringify(message));

        } catch (error) {
            this.logger.error(`Error in NotificationClient sendNotification ${error}`);
        }
    }

}

module.exports = NotificationClient;


