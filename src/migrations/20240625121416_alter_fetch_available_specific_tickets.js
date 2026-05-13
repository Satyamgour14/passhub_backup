/**
 * just format the procedure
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

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE fetch_available_specific_tickets`)
        
};
