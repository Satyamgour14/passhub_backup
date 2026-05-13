/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS validate_user_management`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE validate_user_management(
                IN adminIdValue INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            SELECT id, role, sub_admin_id 
            FROM admin_user_management 
            WHERE id = adminIdValue LIMIT 1`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE validate_user_management`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE validate_user_management(IN adminIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT id, role FROM admin_user_management WHERE id = adminIdValue limit 1`);
    });
};
