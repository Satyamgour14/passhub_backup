const NotificationResultStore = require('../../../../../services/notification/NotificationResultStore'); // Adjust path as necessary
import commonConstants from '~/constants/commonConstants';
import notificationConstants from '~/constants/notificationConstants';
const { TableClient, TableTransaction } = require('@azure/data-tables');

jest.mock('@azure/data-tables', () => ({
    TableClient: jest.fn(),
    TableTransaction: jest.fn().mockImplementation(() => ({
        actions: [],
        deleteEntity: jest.fn(),
    })),
}));

describe('NotificationResultStore', () => {
    let mockLogger, mockAzureKeyVault, mockDateTimeUtil;
    let notificationResultStore;

    beforeEach(() => {
        jest.clearAllMocks();
        
        mockLogger = {
            error: jest.fn(),
        };

        mockAzureKeyVault = {
            getKeyVaultValue: jest.fn(),
        };

        mockDateTimeUtil = {};

        notificationResultStore = new NotificationResultStore({
            logger: mockLogger,
            AzureKeyVault: mockAzureKeyVault,
            DateTimeUtil: mockDateTimeUtil,
        });

        process.env.NOTIFICATION_RESULT_PARTITION_KEY = 'mockPartitionKey';
    });

    describe('unit test cases for getTableCredential function', () => {
        it('should initialize credential if not already initialized', async () => {
            const mockAccountName = 'mockAccountName';
            const mockAccountKey = 'mockAccountKey';

            mockAzureKeyVault.getKeyVaultValue
                .mockResolvedValueOnce(mockAccountName)
                .mockResolvedValueOnce(mockAccountKey);

            await notificationResultStore.getTableCredential();

            expect(mockAzureKeyVault.getKeyVaultValue).toHaveBeenCalledTimes(2);
            expect(mockAzureKeyVault.getKeyVaultValue).toHaveBeenCalledWith(commonConstants.KEY_VAULTS_NAME.BLOB_ACCOUNT_NAME);
            expect(mockAzureKeyVault.getKeyVaultValue).toHaveBeenCalledWith(commonConstants.KEY_VAULTS_NAME.BLOB_ACCOUNT_KEY);
            expect(notificationResultStore.accountName).toBe(mockAccountName);
        });

        it('should not reinitialize credential if already initialized', async () => {
            notificationResultStore.credential = {};
            await notificationResultStore.getTableCredential();
            expect(mockAzureKeyVault.getKeyVaultValue).not.toHaveBeenCalled();
        });

        it('should log an error if initialization fails', async () => {
            const mockError = new Error('Failed to retrieve keys');
            mockAzureKeyVault.getKeyVaultValue.mockRejectedValueOnce(mockError);

            await notificationResultStore.getTableCredential();

            expect(mockLogger.error).toHaveBeenCalledWith('NotificationResultStore Initialization failed:', mockError);
        });
    });

    describe('unit test cases for getTableClient function', () => {
        beforeEach(() => {
            jest.clearAllMocks();
        });

        it('should initialize the TableClient if not already initialized', async () => {
            const mockAccountName = 'mockAccountName';
            const mockAccountKey = 'mockAccountKey';
            const mockTableName = 'mockTable';
            const mockTableClient = { createTable: jest.fn().mockResolvedValue() };

            mockAzureKeyVault.getKeyVaultValue
                .mockResolvedValueOnce(mockAccountName)
                .mockResolvedValueOnce(mockAccountKey);

            TableClient.mockImplementation(() => mockTableClient);

            const result = await notificationResultStore.getTableClient(mockTableName);

            expect(mockAzureKeyVault.getKeyVaultValue).toHaveBeenCalledTimes(2);
            expect(mockAzureKeyVault.getKeyVaultValue).toHaveBeenCalledWith(commonConstants.KEY_VAULTS_NAME.BLOB_ACCOUNT_NAME);
            expect(mockAzureKeyVault.getKeyVaultValue).toHaveBeenCalledWith(commonConstants.KEY_VAULTS_NAME.BLOB_ACCOUNT_KEY);
            expect(TableClient).toHaveBeenCalledWith(
                `https://${mockAccountName}.table.core.windows.net`,
                mockTableName,
                expect.any(Object)
            );
            expect(mockTableClient.createTable).toHaveBeenCalledWith(mockTableName);
            expect(result).toBe(mockTableClient);
        });


        it('should handle errors from TableClient.createTable gracefully', async () => {
            const mockAccountName = 'mockAccountName';
            const mockAccountKey = 'mockAccountKey';
            const mockTableName = 'mockTable';
            const mockError = new Error('CreateTable failed');
            const mockTableClient = { createTable: jest.fn().mockRejectedValue(mockError) };

            mockAzureKeyVault.getKeyVaultValue
                .mockResolvedValueOnce(mockAccountName)
                .mockResolvedValueOnce(mockAccountKey);

            TableClient.mockImplementation(() => mockTableClient);

            const result = await notificationResultStore.getTableClient(mockTableName);

            expect(result).toBeUndefined();
            expect(mockLogger.error).toHaveBeenCalledWith(
                'NotificationResultStore tableClient Initialization failed:',
                mockError
            );
        });

    });

    describe('unit test cases for insertNotificationResult function', () => {
        let mockTableClient;

        beforeEach(() => {
            mockTableClient = {
                createEntity: jest.fn().mockResolvedValue(),
            };

            jest.spyOn(notificationResultStore, 'getTableClient').mockResolvedValue(mockTableClient);
        });

        afterEach(() => {
            jest.clearAllMocks();
        });


        it('should insert a notification result into the table', async () => {
            const mockResult = { partitionKey: 'mockPartition', rowKey: 'mockRow', data: 'test' };
            const mockTableName = 'mockTable';

            await notificationResultStore.insertNotificationResult(mockResult, mockTableName);

            expect(notificationResultStore.getTableClient).toHaveBeenCalledWith(mockTableName);
            expect(mockTableClient.createEntity).toHaveBeenCalledWith(mockResult);
        });
    
        it('should log an error if createEntity fails', async () => {
            const mockResult = { partitionKey: 'mockPartition', rowKey: 'mockRow', data: 'test' };
            const mockTableName = 'mockTable';
            const mockError = new Error('createEntity failed');

            mockTableClient.createEntity.mockRejectedValue(mockError);

            await notificationResultStore.insertNotificationResult(mockResult, mockTableName);

            expect(mockLogger.error).toHaveBeenCalledWith(
                'Error in insertNotificationResult Error:',
                mockError
            );
        });
    
    
    });

    describe('unit test cases for fetchNotifications function', () => {
        let mockTableClient;

        beforeEach(() => {
            mockTableClient = {
                listEntities: jest.fn(),
            };

            jest.spyOn(notificationResultStore, 'getTableClient').mockResolvedValue(mockTableClient);
            jest.spyOn(notificationResultStore, 'getPartitionKey').mockResolvedValue('mockPartitionKey');
        });

        afterEach(() => {
            jest.clearAllMocks();
        });

        const mockSegments = ['segment1', 'segment2'];
        const mockUserId = 12345;
        const mockLimit = 10;
        const mockFetchType = null;
        const mockRowKey = null;
        const mockContinuationToken = null;

        it('should fetch notifications based on provided segments, userId, and limit', async () => {

            const mockEntityResponse = {
                byPage: jest.fn().mockReturnValue({
                    next: jest.fn().mockResolvedValue({ value: [{ id: 'notification1' }, { id: 'notification2' }] }),
                }),
            };

            mockTableClient.listEntities.mockReturnValue(mockEntityResponse);

            const result = await notificationResultStore.fetchNotifications(
                mockSegments,
                mockUserId,
                mockLimit,
                mockFetchType,
                mockRowKey,
                mockContinuationToken
            );

            expect(notificationResultStore.getTableClient).toHaveBeenCalledWith(
                notificationConstants.AZURE_DATA_TABLES.NOTIFICATION_RESULTS
            );
            expect(notificationResultStore.getPartitionKey).toHaveBeenCalled();
            expect(result.notifications).toEqual([{ id: 'notification1' }, { id: 'notification2' }]);
        });

        it('should return an empty array if an error occurs', async () => {

            const mockError = new Error('fetch failed');
            jest.spyOn(notificationResultStore, 'getTableClient').mockRejectedValue(mockError);

            const result = await notificationResultStore.fetchNotifications(
                mockSegments,
                mockUserId,
                mockLimit,
                mockFetchType,
                mockRowKey,
                mockContinuationToken
            );

            expect(mockLogger.error).toHaveBeenCalledWith('Error in fetchNotifications Error:', mockError);
            expect(result).toEqual([]);
        });

    });

    describe('unit test cases for deleteNotifications function', () => {
        let mockTableClient, mockTransaction;

        beforeEach(() => {
            mockTableClient = {
                listEntities: jest.fn(),
                submitTransaction: jest.fn().mockResolvedValue(),
            };

            mockTransaction = {
                actions: [],
                deleteEntity: jest.fn(),
            };

            jest.spyOn(notificationResultStore, 'getTableClient').mockResolvedValue(mockTableClient);
            jest.spyOn(notificationResultStore, 'getPartitionKey').mockResolvedValue('mockPartitionKey');
            TableTransaction.mockImplementation(() => mockTransaction);
        });

        afterEach(() => {
            jest.clearAllMocks();
        });

        const mockTableName = 'mockTable';
            const notificationDeleteAfterDays = 30;
            const mockDate = new Date();

        it('should delete notifications older than the specified days', async () => {
            
            mockDate.setDate(mockDate.getDate() - notificationDeleteAfterDays);

            const mockEntities = [
                { partitionKey: 'mockPartitionKey', rowKey: 'mockRowKey1', timestamp: mockDate.toISOString() },
                { partitionKey: 'mockPartitionKey', rowKey: 'mockRowKey2', timestamp: mockDate.toISOString() },
            ];
            const mockEntityResponse = {
                byPage: jest.fn().mockReturnValue({
                    next: jest.fn().mockResolvedValue({ value: mockEntities, continuationToken: null }),
                }),
            };
            mockTableClient.listEntities.mockReturnValue(mockEntityResponse);

            await notificationResultStore.deleteNotifications(mockTableName, notificationDeleteAfterDays);
            expect(notificationResultStore.getTableClient).toHaveBeenCalledWith(mockTableName);
            expect(notificationResultStore.getPartitionKey).toHaveBeenCalled();
            expect(mockTransaction.deleteEntity).toHaveBeenCalledTimes(mockEntities.length);
            expect(mockTableClient.submitTransaction).toHaveBeenCalledWith(mockTransaction.actions);
        });


        it('should log an error if an exception occurs', async () => {
            const mockError = new Error('Delete failed');
            jest.spyOn(notificationResultStore, 'getTableClient').mockRejectedValue(mockError);
            const result = await notificationResultStore.deleteNotifications(mockTableName, notificationDeleteAfterDays);
            expect(mockLogger.error).toHaveBeenCalledWith('Error in deleteNotifications Error:', mockError);
            expect(result).toBe(false);
        });

    });


    describe('unit test cases for getPartitionKey function', () => {
        it('should return the partition key from the environment variable', async () => {
            const result = await notificationResultStore.getPartitionKey();
            expect(result).toBe('mockPartitionKey');
        });
    });

});
