/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_admin_details`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE fetch_admin_details(IN adminIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select id, fullname, email, profile_img_relative_path, admin_type, device_id from admin where id = adminIdValue limit 1`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_admin_details`)
};
