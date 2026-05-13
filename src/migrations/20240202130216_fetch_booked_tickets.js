/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_booked_tickets`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_booked_tickets(
                    IN bookingId INT
                ) 
                NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                SELECT event_id, event_ticket_type_id, total_quantity                        
                FROM users_bookings 
                WHERE booking_id = bookingId;`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_booked_tickets`)
};