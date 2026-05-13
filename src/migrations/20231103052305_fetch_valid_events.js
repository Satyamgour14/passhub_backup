/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS validate_eventId`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE validate_eventId(IN eventIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select * from events where id = eventIdValue and is_deleted = 0`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw((`DROP PROCEDURE validate_eventId`)
    )
};