/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS delete_ticket`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE delete_ticket( 
            IN eventId INT, IN ticketId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        DELETE FROM events_tickets
        WHERE id = ticketId AND event_id = eventId;
        
        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
      return knex.raw(`DROP PROCEDURE IF EXISTS delete_ticket`)
};
