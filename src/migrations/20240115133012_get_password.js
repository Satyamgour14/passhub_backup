/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_password`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_password(IN userIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select password from users where id = userIdValue limit 1`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE get_password`);
};
