/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_users_single_ticket_booking_record`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_users_single_ticket_booking_record(
            IN userId INT,
            IN eventId INT,
            IN ticketId INT,
            IN bookingStatus INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN

        SELECT booking_id, booking_status, tickets_hold_from 
        FROM users_bookings 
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
    return knex.raw(`DROP PROCEDURE fetch_users_single_ticket_booking_record`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_users_single_ticket_booking_record(
            IN userId INT,
            IN eventId INT,
            IN ticketId INT 
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN

        SELECT booking_id, booking_status, tickets_hold_from 
        FROM users_bookings 
        WHERE user_id = userId  AND event_id = eventId AND event_ticket_type_id = ticketId;

        END`)
    });
};
