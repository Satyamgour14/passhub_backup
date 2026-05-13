/**
 * add join with events_tickets table to fetch ticket type
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_available_specific_tickets`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_available_specific_tickets(
            IN ticketId TEXT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        SELECT
            users_tickets.id as ticketId, 
            users_tickets.event_id as eventId, 
            users_tickets.event_ticket_type_id as eventTicketTypeId,
            et.ticket_type as ticketType
        FROM users_tickets
        LEFT JOIN events_tickets et ON et.id = users_tickets.event_ticket_type_id
        WHERE FIND_IN_SET(users_tickets.id, ticketId) > 0 
        AND is_shared = 0 
        AND is_scanned = 0;`);
        })


};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE fetch_available_specific_tickets`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_available_specific_tickets(
            IN ticketId TEXT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        SELECT
            id as ticketId, 
            event_id as eventId, 
            event_ticket_type_id as eventTicketTypeId
        FROM
            users_tickets
        WHERE FIND_IN_SET(id, ticketId) > 0 
        AND is_shared = 0 
        AND is_scanned = 0;`);
        })

};
