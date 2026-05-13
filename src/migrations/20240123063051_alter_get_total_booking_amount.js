/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_total_booking_amount`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_total_booking_amount(
            IN userId INT,
            IN eventId INT,
            IN bookingStatus INT
        )
        BEGIN
        SELECT SUM(total_quantity * price_of_ticket) AS total_amount
        FROM users_bookings
        WHERE user_id = userId AND event_id = eventId AND booking_status = bookingStatus;

        END;`);
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE get_total_booking_amount`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_total_booking_amount(
            IN userId INT,
            IN eventId INT,
            IN bookingStatus INT
        )
        BEGIN
        SELECT SUM(total_quantity * price_of_ticket) AS total_amount
        FROM users_bookings
        WHERE user_id = userId AND event_id = eventId AND booking_status = 0;

        END;`);
    })
};
