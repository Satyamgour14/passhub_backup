/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS check_email_exist_in_user_management`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE check_email_exist_in_user_management(IN emailValue VARCHAR(100)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select id, unique_record_id from admin_user_management where email = emailValue`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE check_email_exist_in_user_management`)
};
