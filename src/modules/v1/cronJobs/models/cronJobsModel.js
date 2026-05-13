import BaseModel from '~/models/BaseModel';

class cronJobsModel extends BaseModel {

    // Deleting the pending bookings whose holding time has exceeded the allowed holding time.
    async deleteAllPendingTickets(allowedBookingHoldingTime, currentDateTime){
       return await this.executeProcedure('delete_all_pending_bookings(?,?)', [ allowedBookingHoldingTime, currentDateTime ]);
    }

    async getDashboardOrganizerCount(lastProcessedOrganizerId) {
        return await this.fetchMultipleResults('get_dashboard_organizer_count(?)', [lastProcessedOrganizerId]);
    }

    async getDashboardEventCount(lastProcessedEventId) {
        return await this.fetchMultipleResults('get_dashboard_event_count(?)', [lastProcessedEventId]);
    }

    async getDashboardCustomerCount(lastProcessedCustomerId) {
        return await this.fetchMultipleResults('get_dashboard_customer_count(?)', [lastProcessedCustomerId]);
    }

    async getEventsAggregationMatrixData(lastAggregatedBookingId) {
        return await this.fetchMultipleResults('getEventsAggregationDetails(?)', [lastAggregatedBookingId]);
    }

    async upsertEventAggregationAndUpdateAggregationId(jsonEventMatrixData, aggregationProgressObj){
        const { matrixProcessType, processedIdType, processedId, currentDateTime } = aggregationProgressObj;
        return await this.executeProcedure('upsertEventAggregationAndUpdateAggregationId(?,?,?,?,?)', [jsonEventMatrixData, matrixProcessType, processedIdType, processedId, currentDateTime]);
    }
    
    async upsertOrganizationAggregatedMatrixAndUpdateAggregationId(jsonOrganizationMatrixData, jsonAggregationProgressData) {
        return await this.executeProcedure('upsertOrganizationAggregatedMatrixAndUpdateAggregationId(?,?)', [jsonOrganizationMatrixData, jsonAggregationProgressData]);
    }
    
    async getAggregationProgressDetails(aggregationProgressMetrixType, processedIdType) {
        return await this.fetchSingleResult('getAggregationProgress(?,?)', [aggregationProgressMetrixType, processedIdType]);
    }

    async upsertAggregationProcessedId(aggregationProgressObj) {
        const {matrixProcessType, processedIdType, processedId, currentDateTime} = aggregationProgressObj;
        return await this.executeProcedure('upsertAggregationProcessedId(?,?,?,?)', [matrixProcessType, processedIdType, processedId, currentDateTime]);
    }

    async insertAggregationProcessedId(aggregationProgressObj){
        const {matrixProcessType, processedIdType, processedId, currentDateTime} = aggregationProgressObj;
        return await this.executeProcedure('upsertAggregationProcessedId(?,?,?,?)', [matrixProcessType, processedIdType, processedId, currentDateTime]);
    }

    async upsertDashboardAggregatedMatrixAndUpdateAggregationId(aggregationProgressObj) {
        const { matrixProcessType, processedIdType, processedId, currentDateTime, currentDate, totalCount, matrixType } = aggregationProgressObj;
        const parameters = [matrixProcessType, processedIdType, processedId, currentDateTime, currentDate, totalCount, matrixType];
        return await this.executeProcedure('upsertDashboardAggregatedMatrixAndUpdateAggregationId(?,?,?,?,?,?,?)', parameters);
    }


    async getOrganizationAggregatedBookingAmount(lastProcessedBookingId) {
        return await this.fetchMultipleResults('getOrganizationAggregatedBookingAmount(?)', [lastProcessedBookingId]);
    }

    async getOrganizationAggregatedEvents(lastProcessedEventId) {
        return await this.fetchMultipleResults('getOrganizationAggregatedEvents(?)', [lastProcessedEventId]);
    }

    async getOrganizationAggregatedFavourites() {
        return await this.fetchMultipleResults('getOrganizationAggregatedFavourites()', []);
    }
    
}
module.exports = cronJobsModel;