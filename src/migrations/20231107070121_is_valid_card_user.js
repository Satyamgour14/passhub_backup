/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS is_valid_card_user`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE is_valid_card_user(IN userIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select * from users where id = userIdValue limit 1`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE is_valid_card_user`)
};