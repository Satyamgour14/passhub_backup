/**
 * use join and add check to fetch only pending tickets.
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_pending_ticket_list`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetch_pending_ticket_list(
                IN bookingId BIGINT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
            SELECT event_id, event_ticket_type_id, total_quantity
            FROM users_bookings
            LEFT JOIN bookings ON bookings.booking_id = users_bookings.booking_id 
            WHERE users_bookings.booking_id = bookingId 
            AND booking_status = 0;
        `)}
    )
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_pending_ticket_list`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetch_pending_ticket_list(
                IN bookingId BIGINT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
            SELECT event_id, event_ticket_type_id, total_quantity
            FROM bookings
            WHERE booking_id = bookingId;
        `)}
    )
};
