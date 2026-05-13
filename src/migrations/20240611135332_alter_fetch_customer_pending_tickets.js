/**
 * Fetch by booking id
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_customer_pending_tickets`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_customer_pending_tickets(
            IN bookingId BIGINT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            SELECT 
                booking_id, 
                event_id, 
                event_ticket_type_id,
                SUM(total_quantity) AS booking_count
            FROM bookings
            WHERE booking_id = bookingId
            LIMIT 1;
        END`);
    });
};


/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_customer_pending_tickets`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_customer_pending_tickets(
            IN userId INT,
            IN bookingStatus INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            SELECT booking_id, event_id, event_ticket_type_id,
            SUM(total_quantity) AS booking_count
            FROM users_bookings
            WHERE user_id = userId AND booking_status = bookingStatus ORDER BY booking_id DESC LIMIT 1;
        END`);
    });
};
