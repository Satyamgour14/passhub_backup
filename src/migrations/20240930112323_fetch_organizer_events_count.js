/**
 * This procedure create to fetch organizer's published event count
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_organizer_events_count`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_organizer_events_count(
            IN organizerId BIGINT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        SELECT COUNT(id) AS total_events 
        FROM events 
        WHERE organizer_id = organizerId  AND status = 1 AND is_deleted = 0;
        `);
        });
    };
    
    /**
     * @param { import("knex").Knex } knex
     * @returns { Promise<void> }
    */
   exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_organizer_events_count`);
};
