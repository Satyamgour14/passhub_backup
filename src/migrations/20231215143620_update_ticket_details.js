/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_ticket_details`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE update_ticket_details(IN ticketType VARCHAR(255), IN quantity INT, IN maxTicketPerPerson INT, IN price FLOAT(8,2), IN description VARCHAR(255), IN updatedAt DATETIME, IN updatedBy INT, IN whereTicketId INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN 
            UPDATE events_tickets SET ticket_type = ticketType, quantity = quantity, max_ticket_per_person = maxTicketPerPerson, price = price, description = description, updated_at = updatedAt, updated_by = updatedBy WHERE id = whereTicketId; 
        END`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  
    return knex.raw(`DROP PROCEDURE update_ticket_details`)
};
