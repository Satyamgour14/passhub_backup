/**
 * fetch international charges and modified key name using camelCase formate.
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_pending_booking_id`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetch_pending_booking_id(
                IN userId INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
            SELECT booking_id
            FROM users_bookings
            WHERE user_id = userId AND booking_status = 0;
        `)}
    )
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_pending_booking_id`)
};
