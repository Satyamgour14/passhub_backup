import BaseModel from "~/models/BaseModel";

class CustomerEventModel extends BaseModel {

    constructor({ db }) {
        super();
        this.db = db;
    }

    /**
     * Query for fetch customer event details.
     * @param {*} query 
     * @param {*} tableName 
     * @returns 
     */
    async fetchCustomerEventDetails(eventId, userId) {
        var result = await this.db.raw('CALL fetch_events_details(?,?)', [eventId, userId])
        return result[0][0][0];
    }


    /**
     * Query for fetch booking tickets.
     * @param {*} query 
     * @param {*} tableName 
     * @returns 
     */
    async fetchTicketBooking(eventId) {
        var result = await this.db.raw('call fetch_event_tickets(?)', [eventId]);
        return result[0][0]
    }

    /**
     * Update customer event details view count.
     * @param {*} eventId 
     * @param {*} eventViewCount 
     * @returns 
     */
    async updateEventViewCount(eventId, eventViewCount) {
        var result = await this.db.raw('call update_event_view_count(?,?)', [eventId, eventViewCount]);
        return result[0][0]
    }

    /**
     * Query for check valid events.
     * @param {*} eventIdValue 
     * @returns 
     */
    async validateEvents(eventIdValue) {
        var result = await this.db.raw('call validate_eventId(?)', [eventIdValue]);
        return result[0][0]
    }


    async saveFeedbacks(feedbackObj) {
        try {
            await this.db.raw('CALL save_feedbacks(?,?,?,?, @return_id)', [
                feedbackObj.reportedBy,
                feedbackObj.eventId,
                feedbackObj.comment,
                feedbackObj.reportedAt
            ]);

            // get last insert id
            const QueryResult = await this.db.select(this.db.raw('@return_id as feedback_id'));

            // return id if feedback save successfully
            return QueryResult[0].feedback_id ? QueryResult[0].feedback_id : false;

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }
}

module.exports = CustomerEventModel;