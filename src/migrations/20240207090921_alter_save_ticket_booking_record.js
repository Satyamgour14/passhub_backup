/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS save_ticket_booking_record`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE save_ticket_booking_record(
            IN bookingId INT, 
            IN userId INT,
            IN eventId INT,
            IN eventTicketTypeId INT,
            IN totalQuantity INT,
            IN priceOfTicket FLOAT,
            IN transactionId INT,
            IN bookedAt DATETIME,
            IN bookingStatus TINYINT(1),
            IN ticketsHoldFrom DATETIME
        )
        BEGIN
            INSERT INTO users_bookings (
                booking_id, 
                user_id, 
                event_id, 
                event_ticket_type_id, 
                total_quantity,
                price_of_ticket, 
                transaction_id,
                booked_at,
                booking_status,
                tickets_hold_from
            ) VALUES (
                bookingId, 
                userId, 
                eventId, 
                eventTicketTypeId, 
                totalQuantity, 
                priceOfTicket,
                transactionId,
                bookedAt,
                bookingStatus,
                ticketsHoldFrom
            );
        END;`);
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE save_ticket_booking_record`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE save_ticket_booking_record(
            IN bookingId INT, 
            IN userId INT,
            IN eventId INT,
            IN eventTicketTypeId INT,
            IN totalQuantity INT,
            IN priceOfTicket FLOAT,
            IN ticketsHoldFrom DATETIME
        )
        BEGIN
            INSERT INTO users_bookings (
                booking_id, 
                user_id, 
                event_id, 
                event_ticket_type_id, 
                total_quantity,
                price_of_ticket, 
                tickets_hold_from
            ) VALUES (
                bookingId, 
                userId, 
                eventId, 
                eventTicketTypeId, 
                totalQuantity, 
                priceOfTicket,
                ticketsHoldFrom
            );
        END;`);
    })
};
