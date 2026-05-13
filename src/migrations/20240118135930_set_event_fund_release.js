/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_event_fund_release`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE set_event_fund_release(IN eventIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update events set fund_released = 1 where id = eventIdValue`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE set_event_fund_release`);
};
