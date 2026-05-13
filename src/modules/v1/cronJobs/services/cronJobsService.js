// import dependancy
import { StatusCodes } from "http-status-codes";
import notificationConstants from "~/constants/notificationConstants";
import commonConstants from "~/constants/commonConstants";

class cronJobsService {

    constructor({ logger, commonHelpers, cronJobsModel, DateTimeUtil, NotificationResultStore }) {
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.cronJobsModel = cronJobsModel;
        this.DateTimeUtil = DateTimeUtil;
        this.NotificationResultStore = NotificationResultStore;
    }

    async deleteAllPendingTickets() {
        try {

            // allowed time convert into seconds
            const allowedBookingHoldingTime = parseInt(process.env.TICKET_HOLDING_MINUTES) * 60;

            const currentDateTime = this.DateTimeUtil.getCurrentDateTime();

            // deleting all the pending tickets in background
            await this.cronJobsModel.deleteAllPendingTickets(allowedBookingHoldingTime, currentDateTime);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error("Error in deletePendingTickets:", error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR");
        }
    }


    async deleteNotifications() {
        try {
            await this.NotificationResultStore.deleteNotifications(notificationConstants.AZURE_DATA_TABLES.NOTIFICATION_RESULTS, process.env.NOTIFICATION_DELETE_AFTER_DAYS)
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
        } catch (error) {
            this.logger.error("Error in deleteNotifications:", error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR");
        }
    }


    async updateDashboardAggregationsMatrix() {
        try {
            const currentDateTime = this.DateTimeUtil.getCurrentDateTime();
            const matrixProcessTypes = Object.values(commonConstants.AGGREGATION_PROCESS.DASHBOARD_MATRIX_TYPE);
            const defaultProcessedId = 0;

            // Execute all processes in parallel using Promise.allSettled
            const results = await Promise.allSettled(
                matrixProcessTypes.map(async ({ matrixProcessType, method, lastProcessedIdType, matrixType }) => {

                    if (typeof this.cronJobsModel[method] !== 'function') {
                        this.logger.error(`Method not found for progrss type: ${matrixProcessType}`);
                        return { matrixProcessType, totalCount: 0 };
                    }

                    const updateAggregationProgressObj = {
                        matrixProcessType,
                        processedIdType: lastProcessedIdType,
                        processedId: defaultProcessedId,
                        currentDateTime
                    }

                    try {
                        // Fetch last processed ID
                        let aggregationProgressDetails = await this.cronJobsModel.getAggregationProgressDetails(matrixProcessType, lastProcessedIdType);
                        if (!aggregationProgressDetails) {
                            // insert aggregation progress if not exist
                            await this.cronJobsModel.insertAggregationProcessedId(updateAggregationProgressObj);
                            aggregationProgressDetails = { last_processed_id: updateAggregationProgressObj.processedId };
                        }

                        // Fetch dashboard details based on last processed ID
                        const dashboardDetails = await this.cronJobsModel[method](aggregationProgressDetails.last_processed_id);
                        if (dashboardDetails?.length) {

                            await Promise.all(
                                dashboardDetails.map(async (element) => {
                                    const progressObj = {
                                        ...updateAggregationProgressObj,
                                        processedId: element.newLastProcessedId || aggregationProgressDetails.last_processed_id,
                                        totalCount: element.totalCount || 0,
                                        matrixType,
                                        currentDate: this.DateTimeUtil.changeFormat(element.createdDate, 'YYYY-MM-DD')
                                    }

                                    await this.cronJobsModel.upsertDashboardAggregatedMatrixAndUpdateAggregationId(progressObj);
                                })
                            );
                        }
                        return { matrixProcessType, totalCount: dashboardDetails.length };

                    } catch (fetchError) {
                        this.logger.error(`Error processing type: ${matrixProcessType}`, fetchError);
                        return { matrixProcessType, totalCount: 0 };
                    }
                })
            );

            // Extract results and log failed processes
            results.forEach(result => {
                if (result.status === 'rejected') {
                    this.logger.error(`Aggregation failed for process type: ${result.reason?.matrixProcessType || 'Unknown'}`, result.reason);
                }
            });

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
        } catch (error) {
            this.logger.error('Error updating dashboard statistics:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    async updateEventsAggregationsMatrix() {
        try {
            const currentDateTime = this.DateTimeUtil.getCurrentDateTime();
            const defaultProcessedId = 0;
            const matrixProcessType = commonConstants.AGGREGATION_PROCESS.EVENT_MATRIX_TYPE.MATRIX_NAME;
            const updateAggregationProgressObj = {
                matrixProcessType,
                processedIdType: commonConstants.AGGREGATION_PROCESS.EVENT_MATRIX_TYPE.LAST_PROCESSED_ID_TYPE,
                processedId: defaultProcessedId,
                currentDateTime
            }

            const eventsAggregatedMatrixData = await this.getAggregatedData(matrixProcessType, updateAggregationProgressObj.processedIdType, "getEventsAggregationMatrixData")

            if (!eventsAggregatedMatrixData.length) {
                this.logger.info('No events found for aggregation.');
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
            }
            updateAggregationProgressObj.processedId = eventsAggregatedMatrixData[0].last_processed_id;

            const matrixType = [
                commonConstants.MATRIX_TYPE.TOTAL_SOLD,
                commonConstants.MATRIX_TYPE.SOLD_AMOUNT
            ]

            const eventMatrixData = eventsAggregatedMatrixData.flatMap((event) =>
                matrixType.map((type) => (
                    {
                        currentDate: this.DateTimeUtil.changeFormat(event.booked_at, 'YYYY-MM-DD'),
                        eventId: event.event_id,
                        ticketTypeId: event.ticket_id,
                        matrixType: type,
                        value: event?.[type] ?? 0
                    }
                ))
            );

            if (!eventMatrixData.length) {
                this.logger.info('No valid event matrix data to upsert.');
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
            }
            await this.cronJobsModel.upsertEventAggregationAndUpdateAggregationId(JSON.stringify(eventMatrixData), updateAggregationProgressObj);
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error updating events aggregated matrix:', error);
            return await this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    async getAggregatedData(matrixProcessType, lastProcessedIdTypes, getAggregatedMethod) {
        try {
            const currentDateTime = this.DateTimeUtil.getCurrentDateTime();
            const defaultProcessedId = 0;
            const createAggregationProgressObj = (processedIdType) => ({
                matrixProcessType,
                processedId: defaultProcessedId,
                currentDateTime,
                processedIdType
            });

            let progress = await this.cronJobsModel.getAggregationProgressDetails(matrixProcessType, lastProcessedIdTypes);
            if (!progress) {
                await this.cronJobsModel.insertAggregationProcessedId(createAggregationProgressObj(lastProcessedIdTypes));
                progress = { last_processed_id: defaultProcessedId };
            }
            return await this.cronJobsModel[getAggregatedMethod](progress.last_processed_id);
        } catch (error) {
            this.logger.error('Error in getAggregatedData:', error);
            return await this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    async getMaxAggreggatedIds(aggregatedData) {
        const maxIdValue = aggregatedData.reduce((acc, row) => {
            return Math.max(acc, row.lastProcessedId || 0);
        }, 0);

        return maxIdValue;
    }

    async prepareDataForOrganizationMatrix(organizationData, matrixType) {
        const organizationMatrixData = organizationData.flatMap((data) =>
            matrixType.map((type) => (
                {
                    currentDate: this.DateTimeUtil.changeFormat(data.processedDate, 'YYYY-MM-DD'),
                    organizationId: data.organizationId,
                    matrixType: type,
                    value: data?.[type] ?? 0
                }
            ))
        );
        return organizationMatrixData;
    }

    async updateOrganizationsAggregationsMatrix() {
        try {
            const currentDateTime = this.DateTimeUtil.getCurrentDateTime();
            const matrixProcessType = commonConstants.AGGREGATION_PROCESS.ORGANIZATION_MATRIX_TYPE.ORGANIZATION;
            const orgMatrixLastProcessedIdTypes = commonConstants.AGGREGATION_PROCESS.ORGANIZATION_MATRIX_TYPE.LAST_PROCESSED_ID_TYPE;

            const [orgAggregatedBookingAmount, orgAggregatedEvents, orgAggregatedFavourites] = await Promise.all([
                // get organization bookings aggregated data
                this.getAggregatedData(matrixProcessType, orgMatrixLastProcessedIdTypes.BOOKING, "getOrganizationAggregatedBookingAmount"),

                // get organization events aggregated data
                this.getAggregatedData(matrixProcessType, orgMatrixLastProcessedIdTypes.EVENT, "getOrganizationAggregatedEvents"),

                // get organization favourites aggregated data
                this.cronJobsModel.getOrganizationAggregatedFavourites()
            ]);

            // Exit early if no data is available
            if (![orgAggregatedBookingAmount, orgAggregatedEvents, orgAggregatedFavourites].some(arr => arr.length)) {
                this.logger.info('No organization found for aggregation.');
                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
            }

            const updateAggregationProgressObj = {
                matrixProcessType,
                currentDateTime
            }

            // find max booking id and max event id
            const [maxBookingId, maxEventId] = await Promise.all([
                this.getMaxAggreggatedIds(orgAggregatedBookingAmount),
                this.getMaxAggreggatedIds(orgAggregatedEvents)
            ]);

            const orgProcessedIdTypes = [
                orgMatrixLastProcessedIdTypes.EVENT,
                orgMatrixLastProcessedIdTypes.BOOKING
            ];

            const aggregationProgressData = [];
            for (const processedIdType of orgProcessedIdTypes) {
                updateAggregationProgressObj.processedIdType = (processedIdType === orgMatrixLastProcessedIdTypes.EVENT)
                    ? orgMatrixLastProcessedIdTypes.EVENT
                    : orgMatrixLastProcessedIdTypes.BOOKING;

                updateAggregationProgressObj.processedId = (processedIdType === orgMatrixLastProcessedIdTypes.EVENT)
                    ? maxEventId : maxBookingId;

                if (updateAggregationProgressObj.processedId) {
                    aggregationProgressData.push({ ...updateAggregationProgressObj });
                }
            }

            const [bookingMatrix, eventMatrix, favouriteMatrix] = await Promise.all([
                this.prepareDataForOrganizationMatrix(orgAggregatedBookingAmount, [
                    commonConstants.MATRIX_TYPE.USD_AMOUNT,
                    commonConstants.MATRIX_TYPE.BIR_AMOUNT
                ]),
                this.prepareDataForOrganizationMatrix(orgAggregatedEvents, [
                    commonConstants.MATRIX_TYPE.EVENT_COUNT
                ]),
                this.prepareDataForOrganizationMatrix(orgAggregatedFavourites, [
                    commonConstants.MATRIX_TYPE.FAVORITE_COUNT
                ])
            ]);

            // Merge all data
            const organizationMatrixData = [...bookingMatrix, ...eventMatrix, ...favouriteMatrix];
            if (!organizationMatrixData.length) {
                this.logger.info('No valid organization matrix data to upsert.');
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
            }

            await this.cronJobsModel.upsertOrganizationAggregatedMatrixAndUpdateAggregationId(
                JSON.stringify(organizationMatrixData),
                JSON.stringify(aggregationProgressData)
            );

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
        } catch (error) {
            this.logger.error('Error updating organization aggregated matrix:', error);
            return await this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }
}
module.exports = cronJobsService;