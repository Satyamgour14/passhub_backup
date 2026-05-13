/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_account_deleted`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE set_account_deleted(IN userIdValue INT, IN userTypeValue INT, IN deletedAtValue DATETIME) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update users set is_deleted = 1, device_id = null, device_token = null, deleted_at = deletedAtValue where id = userIdValue and user_type = userTypeValue`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE set_account_deleted`)
};
