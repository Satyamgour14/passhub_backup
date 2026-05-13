/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_ticket_hold_from_datetime`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_ticket_hold_from_datetime(
                IN ticketHoldFromTime DATETIME, 
                IN userId INT, 
                IN eventId INT,
                IN bookingStatus INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        UPDATE users_bookings SET 
            tickets_hold_from = ticketHoldFromTime 
            
        WHERE user_id = userId 
        AND event_id = eventId 
        AND booking_status = bookingStatus;

        END;`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_ticket_hold_from_datetime`)
};
