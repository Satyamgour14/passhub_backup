/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_last_pending_ticket_booking_id`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_last_pending_ticket_booking_id(
            IN userId INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            SELECT booking_id 
            FROM users_bookings
            WHERE user_id = userId AND booking_status = 0 ORDER BY booking_id DESC LIMIT 1;
        END`);
    });
};


/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw((`DROP PROCEDURE fetch_last_pending_ticket_booking_id`));
};
