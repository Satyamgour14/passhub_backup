/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_admin_password`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_admin_password(IN adminIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select password from admin where id = adminIdValue limit 1`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE get_admin_password`);
};
