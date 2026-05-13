/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_event_delete`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE set_event_delete(IN eventIdValue INT, IN adminIdValue INT, IN deletedAtValue DATETIME) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update events set is_deleted = 1, deleted_at = deletedAtValue, deleted_by_admin = adminIdValue where id = eventIdValue`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE set_event_delete`);
};
