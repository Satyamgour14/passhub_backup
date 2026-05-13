/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_admin_password`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE set_admin_password(IN adminIdValue INT, IN passwordValue VARCHAR(100)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update admin set password = passwordValue where id = adminIdValue`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE set_admin_password`);
};