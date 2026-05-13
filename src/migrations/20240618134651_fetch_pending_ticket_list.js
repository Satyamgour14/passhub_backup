/**
 * fetch international charges and modified key name using camelCase formate.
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
            FROM bookings
            WHERE booking_id = bookingId;
        `)}
    )
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_pending_ticket_list`)
};
