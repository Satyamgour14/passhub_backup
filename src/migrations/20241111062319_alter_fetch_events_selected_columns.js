/**
 * fetch selected column for editEventDetails, promoteEvent, deleteEvent, ticketList API
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_events_selected_columns`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_events_selected_columns(
            IN eventId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        SELECT 
            event_name,
            organization_id, 
            cover_image,
            status,
            DATE_FORMAT(start_date, "%Y-%m-%d") AS start_date,
            is_deleted,
            currency_id,
            event_type
        FROM events
        WHERE id = eventId;

        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_events_selected_columns`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_events_selected_columns(
            IN eventId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        SELECT 
            organization_id, 
            cover_image,
            status,
            DATE_FORMAT(start_date, "%Y-%m-%d") AS start_date,
            is_deleted,
            currency_id,
            event_type
        FROM events
        WHERE id = eventId;

        END`)
    });
};
