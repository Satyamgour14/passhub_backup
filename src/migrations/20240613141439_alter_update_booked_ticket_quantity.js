/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_booked_ticket_quantity`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_booked_ticket_quantity(
                IN eventId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        UPDATE events_tickets AS et
        JOIN (
            SELECT 
                event_id, 
                event_ticket_type_id, 
                COUNT(id) AS total_booked
            FROM users_tickets
            GROUP BY event_id, event_ticket_type_id
            ) AS ut ON et.event_id = ut.event_id 
            AND et.id = ut.event_ticket_type_id
            
            SET et.booked_quantity = ut.total_booked
            WHERE et.event_id = eventId 
            AND et.id = ut.event_ticket_type_id;
    END;`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_booked_ticket_quantity`)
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
