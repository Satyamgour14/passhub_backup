/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_organizer_current_status`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_organizer_current_status(IN organizerIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select id, organization_id, status from users where id = organizerIdValue and user_type = 2 and is_deleted = 0 limit 1`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE fetch_organizer_current_status`);
};
