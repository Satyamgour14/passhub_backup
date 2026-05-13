/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS unset_favorite_status`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE unset_favorite_status(IN userIdValue INT, IN objectIdValue INT, IN objectTypeValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER DELETE FROM users_favourites WHERE user_id = userIdValue AND object_id = objectIdValue AND object_type = objectTypeValue`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw((`DROP PROCEDURE unset_favorite_status`)
    )
};