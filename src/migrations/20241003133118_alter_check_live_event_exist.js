/**
 * chenge condition for event table apply with end date
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS check_live_event_exist`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE check_live_event_exist(
            IN userId BIGINT, 
            IN organizationId BIGINT, 
            IN currentDate DATE
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
    BEGIN
        SELECT COUNT(events.id) AS live_event_counts
        FROM organization
        INNER JOIN events ON events.organizer_id = organization.organizer_id 
            AND events.end_date >= currentDate AND events.status = 1
        WHERE organization.id = organizationId AND organization.organizer_id = userId;
    END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE check_live_event_exist`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE check_live_event_exist(
            IN userId BIGINT, 
            IN organizationId BIGINT, 
            IN currentDate DATE
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
    BEGIN
        SELECT COUNT(events.id) AS live_event_counts
        FROM organization
        INNER JOIN events ON events.organizer_id = organization.organizer_id 
            AND events.start_date <= currentDate 
            AND events.end_date >= currentDate AND events.status = 1
        WHERE organization.id = organizationId AND organization.organizer_id = userId;
    END`)
    });
};
