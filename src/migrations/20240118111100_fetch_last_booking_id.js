/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_last_booking_id`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_last_booking_id() NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN

        SELECT booking_id 
        FROM users_bookings 
        ORDER BY booking_id DESC LIMIT 1;
        END`);
    });
};


/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw((`DROP PROCEDURE fetch_last_booking_id`));
};
