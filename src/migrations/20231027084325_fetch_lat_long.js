/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_lat_long`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_lat_long(IN userId INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select latitude, longitude from users where id = userId limit 1`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_lat_long`)
};