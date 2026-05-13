/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_event_tickets_count`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_event_tickets_count(
                IN eventId INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            SELECT COUNT('id') as totalCount FROM events_tickets WHERE event_id = eventId`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE get_event_tickets_count`)
};
