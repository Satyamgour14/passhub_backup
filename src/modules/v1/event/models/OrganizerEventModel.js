import BaseModel from "~/models/BaseModel";

class OrganizerEventModel extends BaseModel {
    // Constructor function for initializing dependencies
    constructor({ db }) {
        super();
        this.db = db;
    }

    // calling fetch_organizer_event_details procedure to fetch event details
    async organizerEventDetails(eventID) {
        return await this.fetchSingleResult('fetch_organizer_event_details(?)', [eventID]);
    }

    async getEventTickets(eventID) {
        return await this.fetchMultipleResults('fetch_organizer_event_tickets(?)', [eventID]);
    }

    async deleteEvents(deleteData) {
        const { deleteStatus, deletedBy, deletedAt, whereEventId, whereCreatedBy } = deleteData;
        const result = await this.executeProcedure('delete_events(?,?,?,?,?)', [deleteStatus, deletedBy, deletedAt, whereEventId, whereCreatedBy]);
        return result && result[0].affectedRows > 0;
    }

    async fetchSingleTicketDetails(where) {
        const { ticketId, eventId } = where;
        return await this.fetchSingleResult('fetch_single_ticket(?,?)', [ticketId, eventId]);
    }

    async updateTicketStatus(updateObj) {
        const { setStatus, whereTicketId } = updateObj;
        const result = await this.executeProcedure('update_ticket_status(?,?)', [setStatus, whereTicketId]);
        return result && result[0].affectedRows > 0;
    }

    async updateTicketDetails(updateObj) {
        const { ticketType, quantity, maxTicketPerPerson, price, description, updatedAt, updatedBy, whereTicketId } = updateObj;
        const result = await this.executeProcedure(
            'update_ticket_details(?,?,?,?,?,?,?,?)',
            [ticketType, quantity, maxTicketPerPerson, price, description, updatedAt, updatedBy, whereTicketId]
        );
        return result && result[0].affectedRows > 0;
    }

    async updateEventDetails(updateData) {
        const {
            eventName, description, coverImage, startDate, endDate,
            startAt, endAt, address, latitude, longitude, timeZone,
            currencyId, whereEventId
        } = updateData;
        const result = await this.executeProcedure(
            'update_event_details(?,?,?,?,?,?,?,?,?,?,?,?,?)',
            [eventName, description, coverImage, startDate, endDate, startAt, endAt, address, latitude, longitude, timeZone, currencyId, whereEventId]
        );
        return result && result[0].affectedRows > 0;
    }

    async createEventWithTransaction(eventDetails, ticketsArray) {
        const eventDetailsJson = JSON.stringify(eventDetails);
        const ticketsArrayJson = JSON.stringify(ticketsArray);

        await this.executeProcedure('create_event(?,?, @returned_event_id)', [eventDetailsJson, ticketsArrayJson]);

        const eventIdResult = await this.db.select(this.db.raw('@returned_event_id as event_id'));
        return eventIdResult[0].event_id || false;
    }

    async fetchEventList(fetchEventType, searchText, organizerId, organizationId, offset, limit) {
        return await this.fetchMultipleResults(`organizer_event_list(?,?,?,?,?,?)`, 
            [fetchEventType, searchText, organizerId, organizationId, offset, limit]);
    }

    async getEventTicketCount(eventId) {
        return await this.fetchSingleResult('get_event_tickets_count(?)', [eventId]);
    }

    async deleteTickets(query) {
        const { eventId, ticketId } = query;
        const result = await this.executeProcedure('delete_ticket(?,?)', [eventId, ticketId]);
        return result && result[0].affectedRows > 0;
    }

    async getEventDashboardDetails(eventIdValue, organizerIdValue) {
        return await this.fetchMultipleResults('get_event_dashboard_data(?,?)', [eventIdValue, organizerIdValue]);
    }

    async addTicket(ticketData) {
        const { eventId, ticketType, quantity, maxTicketPerPerson, price, description, createdOn } = ticketData;
        await this.executeProcedure('add_ticket(?,?,?,?,?,?,?, @return_id)', [eventId, ticketType, quantity, maxTicketPerPerson, price, description, createdOn]);

        const ticketIdResult = await this.db.select(this.db.raw('@return_id as ticket_id'));
        return ticketIdResult[0].ticket_id || false;
    }

    async isCloneEventCoverImage(oldImageName, eventId) {
        const result = await this.fetchSingleResult('is_clone_events_cover_img(?,?)', [oldImageName, eventId]);
        return result.result;
    }

    async fetchEventsTicketList(eventId) {
        return await this.fetchMultipleResults('fetch_event_tickets(?)', [eventId]);
    }

    async fetchEventDetailsForClone(eventID) {
        return await this.fetchSingleResult('fetch_event_details_for_clone(?)', [eventID]);
    }

    async fetchEventsSelectedColumn(eventID) {
        return await this.fetchSingleResult('fetch_events_selected_columns(?)', [eventID]);
    }

    // calling update_event_status procedure to update ticket status
    async updateEventStatus(updateData) {
        const { eventId, organizationId, status } = updateData;
        const result = await this.executeProcedure('update_event_status(?,?,?)', [eventId, organizationId, status]);
        return result && result[0].affectedRows > 0;
    }

}

module.exports = OrganizerEventModel;