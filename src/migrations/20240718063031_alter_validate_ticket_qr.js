/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS validate_ticket_qr`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE validate_ticket_qr(
                IN ticketId BIGINT(10), 
                IN eventId BIGINT(10), 
                IN organizationId BIGINT(10)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            
            SELECT 
                users_tickets.is_scanned, 
                CONCAT(users.first_name, ' ', users.last_name) AS scanned_by,
                users.user_image_relative_path AS scanner_profile_picture,
                users_tickets.scanned_at
            FROM
                users_tickets
            INNER JOIN events ON events.id = users_tickets.event_id
            LEFT JOIN users ON users_tickets.scanned_by = users.id
            WHERE
                users_tickets.id = ticketId 
                AND events.id = eventId 
                AND events.organization_id = organizationId`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE validate_ticket_qr`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE validate_ticket_qr(IN ticketId BIGINT(10), IN eventId BIGINT(10), IN organizationId BIGINT(10)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT users_tickets.is_scanned
        FROM
            users_tickets
        INNER JOIN events ON 
            events.id = users_tickets.event_id
        WHERE
            users_tickets.id = ticketId AND events.id = eventId AND events.organization_id = organizationId`
            );
        });
};