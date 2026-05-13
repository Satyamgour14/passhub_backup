/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS validate_ticket_and_scanner_organization`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE validate_ticket_and_scanner_organization(IN secretCodeValue VARCHAR(100), IN organizationIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT COUNT(users_tickets.event_id) as event_count 
            FROM users_tickets 
            LEFT JOIN events 
                ON events.id = users_tickets.event_id 
            WHERE events.organization_id = organizationIdValue 
                AND users_tickets.unique_record_id = secretCodeValue`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw((`DROP PROCEDURE validate_ticket_and_scanner_organization`)
    )
};