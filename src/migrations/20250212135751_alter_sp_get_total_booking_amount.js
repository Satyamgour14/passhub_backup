/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_total_booking_amount`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_total_booking_amount(
            IN bookingId BIGINT
        )
        BEGIN
        SELECT SUM(total_quantity * price_of_ticket) AS total_amount,
        SUM(total_quantity) AS totalQuantity
        FROM bookings
        WHERE bookings.booking_id = bookingId;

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
            IN bookingId BIGINT
        )
        BEGIN
        SELECT SUM(total_quantity * price_of_ticket) AS total_amount
        FROM bookings
        WHERE bookings.booking_id = bookingId;

        END;`);
    })
};
