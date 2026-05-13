/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_dashboard_event_count`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_dashboard_event_count() NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT COUNT('id') as totalCount FROM events WHERE is_deleted = 0 AND status = 1`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE get_dashboard_event_count`)
};
