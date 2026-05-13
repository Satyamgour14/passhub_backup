/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_ticket_booking_quantity`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_ticket_booking_quantity(
                IN totalQuantity INT,
                IN priceOfTicket INT,
                IN userId INT, 
                IN eventId INT, 
                IN ticketId INT, 
                IN bookingStatus INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        UPDATE users_bookings SET 
            total_quantity = totalQuantity 
            
        WHERE user_id = userId 
        AND event_id = eventId 
        AND event_ticket_type_id = ticketId 
        AND booking_status = bookingStatus;

        END`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_ticket_booking_quantity`)
};
