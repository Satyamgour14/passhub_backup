/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS validate_organizerId`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE validate_organizerId(IN organizerIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select * from users where id = organizerIdValue and user_type = 2 and status = 1 and is_deleted = 0`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw((`DROP PROCEDURE validate_organizerId`)
    )
};