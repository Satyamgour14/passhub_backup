/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_ticket_status`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE update_ticket_status(IN setStatus TINYINT(1), IN whereTicketId INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
        BEGIN
            UPDATE events_tickets SET status = setStatus WHERE id = whereTicketId;
        END`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  
    return knex.raw(`DROP PROCEDURE update_ticket_status`)
};
