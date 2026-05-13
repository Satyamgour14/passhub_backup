/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_confirm_booked_tickets`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_confirm_booked_tickets(
            IN userId INT,
            IN eventId INT,
            IN bookingStatus INT,
            IN bookingId INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            SELECT booking_id, event_id, event_ticket_type_id, total_quantity, price_of_ticket
            FROM users_bookings
            WHERE user_id = userId 
                AND event_id = eventId 
                AND booking_status = bookingStatus
                AND booking_id = bookingId
                ORDER BY event_ticket_type_id DESC;
        END`);
    });
};


/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE get_confirm_booked_tickets`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_confirm_booked_tickets(
            IN userId INT,
            IN eventId INT,
            IN bookingStatus INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            SELECT booking_id, event_id, event_ticket_type_id, total_quantity, price_of_ticket
            FROM users_bookings
            WHERE user_id = userId AND event_id = eventId AND booking_status = bookingStatus ORDER BY event_ticket_type_id DESC;
        END`);
    });
};
