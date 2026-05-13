/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS check_ticket_scanned`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE check_ticket_scanned(IN secretCodeValue VARCHAR(100)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT id From users_tickets WHERE is_scanned = 1 AND unique_record_id = secretCodeValue`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw((`DROP PROCEDURE check_ticket_scanned`)
    )
};