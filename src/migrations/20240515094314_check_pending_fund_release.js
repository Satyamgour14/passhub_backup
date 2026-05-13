/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS check_pending_fund_release`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE check_pending_fund_release(IN organizationIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT id FROM events WHERE organization_id = organizationIdValue AND fund_released = 0`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE check_pending_fund_release`);
};
