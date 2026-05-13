/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS check_ticket_uid_exist`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE check_ticket_uid_exist(IN secretCodeValue VARCHAR(100)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT id From users_tickets WHERE unique_record_id = secretCodeValue`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw((`DROP PROCEDURE check_ticket_uid_exist`)
    )
};