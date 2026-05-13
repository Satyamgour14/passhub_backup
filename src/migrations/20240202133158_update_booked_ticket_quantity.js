/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_booked_ticket_quantity`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_booked_ticket_quantity(
                IN eventId INT,
                IN ticketId INT, 
                IN bookedCount INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        UPDATE events_tickets SET 
            booked_quantity = bookedCount
        WHERE id = ticketId 
        AND event_id = eventId;
        END;`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_booked_ticket_quantity`)
};
