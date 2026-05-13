const { QueueServiceClient, StorageSharedKeyCredential } = require('@azure/storage-queue');
import commonConstants from '~/constants/commonConstants';
const { getNotificationDefinition } = require("../../../../../services/notification/NotificationStore");

// Mock dependencies
jest.mock('@azure/storage-queue');
jest.mock('../../../../../services/notification/NotificationGateway');
jest.mock('../../../../../libraries/AzureKeyVault');
jest.mock('../../../../../utils/logger');
jest.mock('../../../../../services/notification/NotificationStore');

let NotificationQueueProcessor;
let NotificationGateway;
let AzureKeyVault;
let logger;
let mockQueueClient;

beforeEach(() => {
    jest.clearAllMocks();

    const container = require('~/dependency');
    NotificationQueueProcessor = container.resolve('NotificationQueueProcessor');
    NotificationGateway = container.resolve('NotificationGateway');
    AzureKeyVault = container.resolve('AzureKeyVault');
    logger = container.resolve('logger');

    mockQueueClient = {
        receiveMessages: jest.fn(),
        deleteMessage: jest.fn(),
        getQueueClient: jest.fn(() => mockQueueClient)
    };
});


describe('NotificationQueueProcessor - initialize', () => {
    it('should initialize QueueServiceClient with correct credentials', async () => {

        AzureKeyVault.getKeyVaultValue
            .mockResolvedValueOnce('mockAccountName')
            .mockResolvedValueOnce('mockAccountKey');

        await NotificationQueueProcessor.initialize();
        expect(AzureKeyVault.getKeyVaultValue).toHaveBeenCalledWith(commonConstants.KEY_VAULTS_NAME.BLOB_ACCOUNT_NAME);
        expect(AzureKeyVault.getKeyVaultValue).toHaveBeenCalledWith(commonConstants.KEY_VAULTS_NAME.BLOB_ACCOUNT_KEY);
        expect(QueueServiceClient).toHaveBeenCalledWith(
            'https://mockAccountName.queue.core.windows.net',
            expect.any(StorageSharedKeyCredential)
        );
    });

});


describe('NotificationQueueProcessor - listenToQueue', () => {
    QueueServiceClient.prototype.getQueueClient = jest.fn(() => mockQueueClient);

    it('should process messages correctly', async () => {
        const mockMessage = {
            messageText: Buffer.from(JSON.stringify({
                templateName: 'template1',
                segments: ['fav-org-2'],
                version: 'v1',
                payload: { key: 'value' },
            })).toString('base64'),
            messageId: 'mockMessageId',
            popReceipt: 'mockPopReceipt',
        };

        mockQueueClient.receiveMessages.mockResolvedValueOnce({
            receivedMessageItems: [mockMessage],
        });

        const mockNotificationDefinition = { v1: {} };

        getNotificationDefinition.mockResolvedValueOnce(mockNotificationDefinition);

        NotificationGateway.processNotification.mockResolvedValue(true);
        mockQueueClient.deleteMessage.mockResolvedValueOnce(true);
        await NotificationQueueProcessor.listenToQueue();
        mockQueueClient.receiveMessages.mockResolvedValueOnce({
            receivedMessageItems: [],
        });

        expect(mockQueueClient.receiveMessages).toHaveBeenCalled();
        expect(NotificationGateway.processNotification).toHaveBeenCalledWith(
            mockNotificationDefinition,
            ['fav-org-2'],
            'v1',
            { key: 'value' }
        );
        expect(mockQueueClient.deleteMessage).toHaveBeenCalledWith('mockMessageId', 'mockPopReceipt');
    });
});

