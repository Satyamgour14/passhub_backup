import BaseModel from '~/models/BaseModel';

class CustomerTicketsModel extends BaseModel {
    constructor({ db, logger }) {
        super();
        this.db = db;
        this.logger = logger;
    }

    // Fetch booking list 
    async fetchCustomerBookingList(fetchTicketType, userId, transactionDate, offset, limit) {
       return await this.fetchMultipleResults('get_customer_booking_list(?,?,?,?,?)', [fetchTicketType, userId, transactionDate, offset, limit]);
    }

    // Fetch ticket detail using procedure get_customer_ticket_details
    async fetchCustomerTicketDetails(bookingId) {
        try {
            return await this.fetchSingleResult('get_customer_ticket_details(?)', [bookingId]);
        } catch (error) {
            this.logger.error(error);
            return false;
        }
    }

    // Fetch all tickets using procedure get_customer_tickets_list
    async fetchCustomerTicketList(bookingId) {
        try {
            return await this.fetchMultipleResults('get_customer_tickets_list(?)', [bookingId]);
        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    // Check ticket availability using procedure check_ticket_availability
    async checkTicketAvailability(bookingId, ticketTypeId) {
        try {
            return await this.fetchSingleResult('check_ticket_availability(?,?)', [bookingId, ticketTypeId]);
        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    // Update shared ticket detail using procedure update_shared_ticket
    async updateSharedTicketDetail(updateData) {
        try {
            const { sharedToEmail, sharedAt, wherebookingId, whereticketId } = updateData;
            const result = await this.executeProcedure('update_shared_ticket(?,?,?,?)', [sharedToEmail, sharedAt, wherebookingId, whereticketId]);
            // Return true if operation runs successfully
            return result && result[0].affectedRows ? true : false;
        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    // Fetch user details using procedure get_user_details
    async getUserDetails(userId) {
        try {
            return await this.fetchSingleResult('get_user_details(?)', [userId]);
        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    // Fetch available specific tickets using procedure fetch_available_specific_tickets
    async fetchAvailableSpecificTickets(ticketId) {
        try {
            return await this.fetchMultipleResults('fetch_available_specific_tickets(?)', [ticketId]);
        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }
}

module.exports = CustomerTicketsModel;
