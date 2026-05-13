/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS validate_n_check_unused_admin_uniqueRID`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE validate_n_check_unused_admin_uniqueRID(IN uniqueRecordIdValue VARCHAR(100)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select unique_record_id from admin_user_management where unique_record_id = uniqueRecordIdValue and sub_admin_id is null limit 1`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE validate_n_check_unused_admin_uniqueRID`)
};
