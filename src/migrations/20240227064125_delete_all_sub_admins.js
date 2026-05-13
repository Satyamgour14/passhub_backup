/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS truncate_admin_tables`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE delete_all_sub_admins() NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            DELETE FROM admin WHERE admin_type != 1;`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE delete_all_sub_admins`);
};
