const { TableClient, AzureNamedKeyCredential, odata, TableTransaction } = require('@azure/data-tables');
import commonConstants from "~/constants/commonConstants";
import notificationConstants from "~/constants/notificationConstants";

class NotificationResultStore {
    constructor({ logger, AzureKeyVault }) {
        this.logger = logger;
        this.AzureKeyVault = AzureKeyVault;
        this.credential = null;
        this.accountName = null;
        this.tableClients = {};
    }

    async getTableCredential() {
        try {
            if (!this.credential) {
                this.accountName = await this.AzureKeyVault.getKeyVaultValue(commonConstants.KEY_VAULTS_NAME.BLOB_ACCOUNT_NAME);
                const accountKey = await this.AzureKeyVault.getKeyVaultValue(commonConstants.KEY_VAULTS_NAME.BLOB_ACCOUNT_KEY);

                this.credential = new AzureNamedKeyCredential(this.accountName, accountKey);
            }
        } catch (error) {
            this.logger.error('NotificationResultStore Initialization failed:', error);
        }
    }

    async getTableClient(tableName) {
        try {
            await this.getTableCredential();

            let tableClient = this.tableClients[tableName];
            if (!tableClient) {
                tableClient = new TableClient(
                    `https://${this.accountName}.table.core.windows.net`,
                    tableName,
                    this.credential
                );

                await tableClient.createTable(tableName);
                this.tableClients[tableName] = tableClient;
            }
            return tableClient;

        } catch (error) {
            this.logger.error('NotificationResultStore tableClient Initialization failed:', error);
        }
    }

    async getPartitionKey(){
        return process.env.NOTIFICATION_RESULT_PARTITION_KEY;
    }

    async insertNotificationResult(result, tableName) {

        const tableClient = await this.getTableClient(tableName);
        try {
            await tableClient.createEntity(result);
        } catch (error) {
            this.logger.error('Error in insertNotificationResult Error:', error);
        }
    }

    async fetchNotifications(segments, userId, limit, fetchType, rowKey, continuationToken) {
        try {
            const tableName = notificationConstants.AZURE_DATA_TABLES.NOTIFICATION_RESULTS;
            const tableClient = await this.getTableClient(tableName);
            userId = userId.toString();

            // fetch partition key
            const partitionKey = await this.getPartitionKey();

            const segmentConditions = segments
            .map(segment => `segments eq '${segment}'`)
            .join(" or ");
            
            let filter = `PartitionKey eq '${partitionKey}' and (${segmentConditions})`;
            
            if (rowKey) {
                const rowKeyCondition = fetchType == notificationConstants.FETCH_TYPE.NEWER
                    ? `RowKey lt '${rowKey}'`
                    : `RowKey gt '${rowKey}'`;
    
                filter += ` and (${rowKeyCondition})`;
            }
            
            const entitiesResponse = tableClient.listEntities({
                queryOptions: { filter },
                continuationToken: continuationToken
            });

            const entities = await entitiesResponse.byPage({ maxPageSize: limit }).next();

            return {
                notifications: entities.value
            }
        } catch (error) {
            this.logger.error("Error in fetchNotifications Error:", error);
            return [];
        }
    }

    async deleteNotifications(tableName, notificationDeleteAfterDays) {
        try {
            const tableClient = await this.getTableClient(tableName);

            const notificationDeleteAfterDate = new Date();
            notificationDeleteAfterDate.setDate(notificationDeleteAfterDate.getDate() - notificationDeleteAfterDays);
            const maxTimestamp = 9999999999999;
            let invertedTimestampCutoff = (maxTimestamp - notificationDeleteAfterDate.getTime()).toString();
            let continuationToken = null;

            const startTime = Date.now();
            const stopProcessAfterMinutes = 5;
            const pageSize = 100;
            const timeoutDuration = stopProcessAfterMinutes * 60 * 1000; // minutes in milliseconds

            // fetch partition key
            const partitionKey = await this.getPartitionKey();

            do {
                // Stop process if stopProcessAfterMinutes have passed
                if (Date.now() - startTime > timeoutDuration) {
                    break;
                }

                const options = {
                    queryOptions: {
                        filter: `PartitionKey eq '${partitionKey}' and RowKey gt '${invertedTimestampCutoff}'`
                    },
                    continuationToken
                };
                const entitiesResponse = tableClient.listEntities(options);
                const entitiesPage = await entitiesResponse.byPage({ maxPageSize: pageSize }).next();
                const entities = entitiesPage.value;

                if (entities.length > 0) {
                    // Update continuationToken and invertedTimestampCutoff for next page
                    let lastIndex = entities.length - 1;
                    invertedTimestampCutoff = entities[lastIndex].rowKey;
                    continuationToken = entities.continuationToken;
                    const transaction = new TableTransaction();

                    for (const entity of entities) {
                        const timestamp = new Date(entity.timestamp);
                        if (timestamp <= notificationDeleteAfterDate) {
                            // transaction.deleteEntity({ entity.partitionKey, entity.rowKey });
                            transaction.deleteEntity(entity.partitionKey, entity.rowKey);
                        }
                    }
                    await tableClient.submitTransaction(transaction.actions);
                
                } else {
                    break;
                }
            } while (continuationToken);

        } catch (error) {
            this.logger.error("Error in deleteNotifications Error:", error);
            return false;
        }
    }
}

module.exports = NotificationResultStore;