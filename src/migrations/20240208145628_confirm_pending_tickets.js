/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS confirm_pending_tickets`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE confirm_pending_tickets(
                IN priceOfTicket FLOAT,
                IN transactionId INT,
                IN bookedAt DATETIME,
                IN bookingStatus TINYINT(1),
                IN ticketsHoldFrom DATETIME,
                IN bookingId INT,
                IN ticketId INT
            )NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN 
                UPDATE users_bookings 
                SET price_of_ticket = priceOfTicket, 
                transaction_id = transactionId,
                booked_at = bookedAt,
                booking_status = bookingStatus,
                tickets_hold_from = ticketsHoldFrom
            WHERE booking_id = bookingId
                AND event_ticket_type_id = ticketId;
            END`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE confirm_pending_tickets`);
};
