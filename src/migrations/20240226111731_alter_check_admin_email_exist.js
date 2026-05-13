/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS check_admin_email_exist`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE check_admin_email_exist(
        IN emailValue VARCHAR(100)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        SELECT id, email, password, admin_type, forgot_pass_unique_code FROM admin WHERE email = emailValue LIMIT 1`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE check_admin_email_exist`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE check_admin_email_exist(IN emailValue VARCHAR(100)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select id, email, password from admin where email = emailValue limit 1`)
    });
};
