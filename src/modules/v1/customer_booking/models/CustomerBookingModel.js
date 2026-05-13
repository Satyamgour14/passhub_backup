import BaseModel from '~/models/BaseModel'

class CustomerBookingModel extends BaseModel {

    constructor({ db, logger }) {
        super();
        this.db = db;
        this.logger = logger;
    }

    // return total booking amount of any event
    async getTotalBookingAmount(queryData) {
            const { bookingId } = queryData;
            return await this.fetchSingleResult(`get_total_booking_amount(?)`, [bookingId]);
    }

    // fetch pending and all booked tickets data of the customer
    async fetchCustomerPendingTickets(bookingId) {
        return await this.fetchSingleResult(`fetch_customer_pending_tickets(?)`, [bookingId]);
    }


    // return customer data
    async isValidCardUser(userId) {
        return await this.fetchSingleResult('is_valid_card_user(?)', [userId]);
    }


    // check payment intent id is used
    async isPaymentIntentIdExist(intentId) {
            const response = await this.fetchSingleResult(`is_payment_intent_id_exist(?)`, [intentId]);
            return response.result;
    }

    // get booked tickets
    async getBookedTickets(bookingId) {
        return await this.fetchMultipleResults(`fetch_booked_tickets(?)`, [bookingId]);
    }


    // fetch event details
    async fetchEventDetails(eventId) {
        return await this.fetchSingleResult('validate_eventId(?)', [eventId]);
    }


    // fetch default customer user of the organization
    async fetchDefaultCustomer(organizationId) {
        return await this.fetchSingleResult('fetch_default_customer_user(?)', [organizationId]);
    }


    // call fetch_customer_profile_details procedure to get customer details
    async fetchCustomerProfileDetails(userIdValue) {
        return await this.fetchSingleResult('fetch_customer_profile_details(?)', [userIdValue]);
    }

    // This function fetch gateway fee
    async fetchPaymentFee(gatewayType) {
        return await this.fetchSingleResult('fetch_payment_fee(?)', [gatewayType]);
    }


    /**
     * This function insert user-bookings in pending using sql transaction
     * @param {*} bookingData 
     * @param {*} ticketData 
     * @returns 
     */
    async createUserBooking(bookingData, ticketData, pendingTicketsList=[]) {
        try {
            const bookingId = bookingData.bookingId ? bookingData.bookingId : null;
            const bookingDataJson = JSON.stringify(bookingData);
            const ticketDataJson = JSON.stringify(ticketData);
            const pendingTicketsListJson = JSON.stringify(pendingTicketsList);

            await this.db.raw('call create_user_booking(?,?,?,?,@returned_booking_id)', 
                [ bookingDataJson, ticketDataJson, bookingId, pendingTicketsListJson]);

            // get last insert id
            const bookingResult = await this.db.select(this.db.raw('@returned_booking_id as bookingId'));
            // return bookingId if booking created successfully
            return {
                status: true,
                bookingId: bookingResult[0].bookingId
            };

        } catch (error) {
            this.logger.error('Error in CustomerBookingModel.createUserBooking:',error);            
            return {
                status: false,
                messageCode: error.sqlMessage
            };
        }
    }


    /**
     * This function insert user-transaction and user-tickets using sql transaction
     * also update pending tickets status making it confirm 
     * @param {*} transactionObj 
     * @param {*} ticketsArrayObj 
     * @param {*} bookingId 
     * @returns 
     */
    async insertTransactionAnduserTicketsAndUpdateBookings(transactionObj, ticketsArrayObj, bookingId, bookedTicketsArrayObj) {
        try {
            const transactionObjJson = JSON.stringify(transactionObj);
            const ticketsArrayObjJson = JSON.stringify(ticketsArrayObj);
            const bookedTicketsArrayObjJson = JSON.stringify(bookedTicketsArrayObj);

            await this.db.raw('call insert_transaction_and_user_tickets_and_update_booking(?,?,?,?, @returned_transaction_id)',
                [transactionObjJson, ticketsArrayObjJson, bookedTicketsArrayObjJson, bookingId]
            );

            // get last insert id
            const queryResult = await this.db.select(this.db.raw('@returned_transaction_id as transactionId'));
            // return transaction id if booking comleted
            return queryResult[0].transactionId ? queryResult[0].transactionId : false;

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }


    // fetch pending booking id if exist
    async fetchPendingBookingId(userId){
        return await this.fetchSingleResult('fetch_pending_booking_id(?)', [userId]);  
    }


    // delete or fetch customers pending tickets associated with bookingId
    async deleteOrFetchPendingTicketBookings(bookingId, isDeletePendingTickets = 0) {
        try {
            const result = await this.db.raw(`call delete_or_fetch_pending_ticket_bookings(?,?)`, 
                [ bookingId, isDeletePendingTickets ]);

            return !isDeletePendingTickets ? result[0][0] : true;

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }


    // fetch all tickets using procedure get_customer_tickets_list
    async fetchCustomerTickets(bookingId) {
        return await this.fetchMultipleResults('get_customer_tickets_list(?)', [bookingId]);
    }

    async getTaxesBasedOnEventLocation(countryCode, stateCode){
        return await this.fetchMultipleResults('getTaxesBasedOnEventLocation(?,?)', [countryCode, stateCode]);
    }

}


module.exports = CustomerBookingModel;