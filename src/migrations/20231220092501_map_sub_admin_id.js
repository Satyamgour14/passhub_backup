/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS map_sub_admin_id`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE map_sub_admin_id(IN adminIdValue INT, IN uniqueRecordIdValue VARCHAR(50)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update admin_user_management set sub_admin_id = adminIdValue where unique_record_id = uniqueRecordIdValue`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE map_sub_admin_id`)
};
