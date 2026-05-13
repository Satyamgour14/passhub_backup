/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS update_shared_ticket`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE update_shared_ticket(
        IN sharedToEmail VARCHAR(50), 
        IN sharedAt DATETIME,
        IN wherebookingId INT,
        IN whereticketTypeId INT)
    
        NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN 
            UPDATE users_tickets 
            SET is_shared = 1, 
                shared_to_email = sharedToEmail,
                shared_at = sharedAt
            WHERE booking_id = wherebookingId AND event_ticket_type_id = whereticketTypeId AND is_shared = 0
            LIMIT 1; 
        END`);
    })
    

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE update_shared_ticket`)
        
};
