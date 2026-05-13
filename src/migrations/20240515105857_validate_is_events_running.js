/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS validate_is_events_running`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE validate_is_events_running(IN organizationIdValue INT, IN currentDateValue DATE) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT id FROM events WHERE organization_id = organizationIdValue AND end_date >= currentDateValue`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE validate_is_events_running`);
};
