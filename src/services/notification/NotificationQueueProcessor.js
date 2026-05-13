const { sendMessageToQueue } = require('~/config/azureQueueConfig');
const { QueueServiceClient, StorageSharedKeyCredential } = require('@azure/storage-queue');
const { getNotificationDefinition } = require("./NotificationStore");
import commonConstants from "~/constants/commonConstants";
import notificationConstants from "~/constants/notificationConstants";

class NotificationQueueProcessor {

    constructor({ AzureKeyVault, logger, NotificationGateway }) {
        this.azureKeyVault = AzureKeyVault;
        this.logger = logger;
        this.NotificationGateway = NotificationGateway;
        this.queueServiceClient = null;
        this._shouldStop = false;
        this._isRunning = false;
        this.delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    }

    stop() {
        this._shouldStop = true;
        this._isRunning = false;
        this.logger.info("Notification queue processor stopped.");
    }

    start() {
        if (!this._isRunning) {
            this._shouldStop = false;
            this._isRunning = true;

            return this.listenToQueue().catch((err) => {
                this.logger.error("Error listening to the queue:", err);
                this._isRunning = false;
                throw err;
            });
        } else {
            this.logger.warn("NotificationQueueProcessor is already running.");
            return Promise.resolve();
        }
    }

    async initialize() {
        try {
            if (!this.queueServiceClient) {

                const accountName = await this.azureKeyVault.getKeyVaultValue(commonConstants.KEY_VAULTS_NAME.BLOB_ACCOUNT_NAME);
                const accountKey = await this.azureKeyVault.getKeyVaultValue(commonConstants.KEY_VAULTS_NAME.BLOB_ACCOUNT_KEY);

                const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);
                this.queueServiceClient = new QueueServiceClient(
                    `https://${accountName}.queue.core.windows.net`,
                    sharedKeyCredential
                );
            }
        } catch (error) {
            this.logger.error('QueueClient Initialization failed:', error);
        }
    }    

    async moveToDeadLetterQueue(queueClient, message, reason) {
        const deadLetterContent = {
            originalMessage: message.messageText,
            messageId: message.messageId,
            reason,
            timestamp: new Date().toISOString()
        };

        let success = false;
        let attempt = 0;
        let maxRetries = 3;
        let backOffDelayInMs = 5000;
        const maxBackoffDelayInMs = 40000;
        const backoffMultiplier = 2;

        while (attempt < maxRetries) {
            try {
                await sendMessageToQueue(notificationConstants.NOTIFICATION_DEAD_LETTER_QUEUE_NAME, JSON.stringify(deadLetterContent));
                success = true;
                break;
            } catch (error) {
                attempt++;
                this.logger.warn(`Attempt ${attempt} to send message to DLQ failed:`, error);
                if (attempt < maxRetries) {
                    await this.delay(backOffDelayInMs);
                    backOffDelayInMs = Math.min(backOffDelayInMs * backoffMultiplier, maxBackoffDelayInMs);
                }
            }
        }
        
        try {
            // Delete the message from main queue after moving to DLQ
            await queueClient.deleteMessage(message.messageId, message.popReceipt);
            if (!success) {
                this.logger.error(`Message deleted from main queue, but failed to move to dead-letter queue after ${maxRetries} attempts. MessageId: ${message.messageId}, Reason: ${reason}`);
            }
        } catch (err) {
            this.logger.error("Failed to move message to dead-letter queue:", err);
        }
    }

    async updateMessageVisibility(queueClient, message) {
        try {
            await queueClient.updateMessage(
                message.messageId,
                message.popReceipt,
                message.messageText,
                notificationConstants.MESSAGE_VISIBILITY_TIMEOUT_IN_SECONDS
            );
        } catch (error) {
            this.logger.error("Failed to update message visibility time:", err);
        }
    }

    async listenToQueue() {
        await this.initialize();
        const maxRetryCount = 5;
        let backOffDelayInMs = 5000; //Start with a 5-second delay
        const maxBackoffDelayInMs = 40000; //Maximum backoff delay of 40 seconds
        const backoffMultiplier = 2; //Exponential multiplier

        const queueClient = this.queueServiceClient.getQueueClient(notificationConstants.NOTIFICATION_QUEUE_NAME);

        while (!this._shouldStop) {
            const messages = await queueClient.receiveMessages({ numberOfMessages: 10, visibilityTimeout: 300 });

            if (messages.receivedMessageItems.length > 0) {
                // Reset backoff delay if we successfully receive messages
                backOffDelayInMs = 5000;

                await Promise.all(messages.receivedMessageItems.map(async (message) => {
                    try {
                        const messageContent = JSON.parse(Buffer.from(message.messageText, 'base64').toString('utf8'));

                        const notificationDefinition = await getNotificationDefinition(messageContent.templateName);

                        if (!messageContent.version || !notificationDefinition[messageContent.version]) {
                            const errMessage = `Notification version ${messageContent.version} not found for template ${messageContent.templateName}`;
                            this.logger.error(errMessage);
                            await this.moveToDeadLetterQueue(queueClient, message, errMessage);
                        } else {
                            // Process the notification
                            await this.NotificationGateway.processNotification(notificationDefinition, messageContent.segments, messageContent.version, messageContent.payload);

                            // Delete the message after processing
                            await queueClient.deleteMessage(message.messageId, message.popReceipt);
                        }

                    } catch (err) {
                        this.logger.error("Error processing message:", err);

                        // make message visible immediately to retry sooner
                        if (message.dequeueCount < maxRetryCount) {
                            await this.updateMessageVisibility(queueClient, message);
                        } else {
                            // Move to dead-letter queue if it exceeds max dequeue count
                            await this.moveToDeadLetterQueue(queueClient, message, err.message);
                        }
                    }
                }));
            } else {
                // Apply exponential backoff if no messages are received
                await this.delay(backOffDelayInMs);
                backOffDelayInMs = Math.min(backOffDelayInMs * backoffMultiplier, maxBackoffDelayInMs);
            }
        }
        this.logger.info("NotificationQueueProcessor stopped.");
    }

}

module.exports = NotificationQueueProcessor;
