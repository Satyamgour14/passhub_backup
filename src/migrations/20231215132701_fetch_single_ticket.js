/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_single_ticket`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_single_ticket(IN ticketId INT, IN eventId INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN 
            SELECT * FROM events_tickets WHERE id = ticketId AND event_id = eventId;
        END`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  
    return knex.raw(`DROP PROCEDURE fetch_single_ticket`)
};
