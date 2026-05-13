/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS delete_pending_ticket_booking`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE delete_pending_ticket_booking(
            IN userId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        DELETE FROM users_bookings WHERE booking_status = 0  AND user_id = userId;

        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE delete_pending_ticket_booking`)
};
