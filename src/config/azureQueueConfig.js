const { QueueServiceClient, StorageSharedKeyCredential } = require('@azure/storage-queue');
import commonConstants from "~/constants/commonConstants";
import logger from "~/utils/logger";

let queueServiceClient = null;
let isInitializing = false;

async function initialize() {
    if (queueServiceClient || isInitializing) return; // Prevent multiple initializations
    isInitializing = true;

    try {
        const container = require('~/dependency');
        const azureKeyVault = container.resolve("AzureKeyVault");

        const accountName = await azureKeyVault.getKeyVaultValue(commonConstants.KEY_VAULTS_NAME.BLOB_ACCOUNT_NAME);
        const accountKey = await azureKeyVault.getKeyVaultValue(commonConstants.KEY_VAULTS_NAME.BLOB_ACCOUNT_KEY);

        const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);
        queueServiceClient = new QueueServiceClient(
            `https://${accountName}.queue.core.windows.net`,
            sharedKeyCredential
        );
    } catch (error) {
        logger.error('QueueClient initialization failed:', error.message);
        throw error; // Rethrow the original error for better stack trace
    } finally {
        isInitializing = false;
    }
}

async function sendMessageToQueue(queueName, message) {
    try {
        await initialize();

        const queueClient = queueServiceClient.getQueueClient(queueName);
        await queueClient.createIfNotExists();

        await queueClient.sendMessage(Buffer.from(message).toString('base64'));

    } catch (error) {
        logger.error(`Error in azureQueueConfig sendMessageToQueue: ${error.message}`);
        throw error; // Rethrow the original error for better debugging context
    }
}

module.exports = { sendMessageToQueue };