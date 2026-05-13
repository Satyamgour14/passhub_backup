/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_organizer_active_status`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE set_organizer_active_status(IN organizerIdValue INT, IN statusValue INT, IN updatedAtValue DATETIME) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER UPDATE users SET status = statusValue, updated_at = updatedAtValue WHERE id = organizerIdValue`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE set_organizer_active_status`);
};
