/**
 * remove limit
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
                bookings.booking_id, 
                event_id, 
                event_ticket_type_id,
                SUM(total_quantity) AS booking_count,
                users_bookings.tickets_hold_from
            FROM bookings
            LEFT JOIN users_bookings ON bookings.booking_id = users_bookings.booking_id
            WHERE bookings.booking_id = bookingId;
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
            IN bookingId BIGINT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            SELECT 
                bookings.booking_id, 
                event_id, 
                event_ticket_type_id,
                SUM(total_quantity) AS booking_count,
                users_bookings.tickets_hold_from
            FROM bookings
            LEFT JOIN users_bookings ON bookings.booking_id = users_bookings.booking_id
            WHERE bookings.booking_id = bookingId
            LIMIT 1;
        END`);
    });
};
