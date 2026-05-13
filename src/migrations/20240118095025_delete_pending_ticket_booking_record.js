/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS delete_pending_ticket_booking_record`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE delete_pending_ticket_booking_record(
            IN userId INT,
            IN eventId INT,
            IN ticketId INT,
            IN bookingStatus INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        DELETE FROM users_bookings 
        WHERE user_id = userId 
        AND event_id = eventId
        AND event_ticket_type_id = ticketId
        AND booking_status = bookingStatus;

        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE delete_pending_ticket_booking_record`)
};
