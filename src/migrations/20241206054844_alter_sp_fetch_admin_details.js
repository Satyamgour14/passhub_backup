/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_admin_details`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE fetch_admin_details(
            IN adminIdValue INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        SELECT admin.id, 
            admin.fullname, 
            admin.email, 
            admin.profile_img_relative_path, 
            admin.admin_type, 
            admin.device_id, 
            admin_user_management.role 
        FROM admin
        LEFT JOIN admin_user_management ON admin_user_management.sub_admin_id = admin.id
        WHERE admin.id = adminIdValue 
        LIMIT 1`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_admin_details`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_admin_details(IN adminIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select id, fullname, email, profile_img_relative_path, admin_type, device_id from admin where id = adminIdValue limit 1`);
    });
};
