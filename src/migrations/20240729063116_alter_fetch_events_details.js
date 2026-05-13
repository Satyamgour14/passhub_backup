/**
 * Task: fetch actual min-max price even after all the tickets are inactive
 * due to this task add one more join with events_tickets table 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_events_details`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetch_events_details(
                IN eventId INT, 
                IN userIdValue INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            SELECT 
                events.id as event_id, 
                event_name, 
                events.description, 
                DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date, 
                DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date, 
                start_at, end_at, 
                events.address, 
                events.latitude, 
                events.longitude,
                
                IF(IFNULL(SUM(events_tickets.quantity), 0) = 
                    IFNULL(SUM(events_tickets.booked_quantity), 0) + IFNULL(SUM(events_tickets.hold_quantity), 0),
                1, 0) as isSold,

                event_type, 
                events.currency_id, 
                events.time_zone, 
                IFNULL(MIN(et.price), 0) AS min_price,
                IFNULL(MAX(et.price), 0) AS max_price,
                organization.organization_name, 
                (
                    CASE WHEN object_id IS NOT NULL THEN 1 ELSE 0 END
                ) AS favourite_status, 
                events.cover_image, 
                users.id as organizer_id,
                users.user_image_relative_path AS organizer_image, 
                users.first_name, 
                users.last_name, 
                view_count 
            FROM events 
            LEFT JOIN events_tickets et ON et.event_id = events.id
            LEFT JOIN events_tickets ON events_tickets.event_id = events.id AND events_tickets.status = 1
            LEFT JOIN organization ON organization.id = events.organization_id 
            LEFT JOIN users_favourites ON users_favourites.object_id = events.id 
                AND object_type = 1 
                AND users_favourites.user_id = userIdValue
            LEFT JOIN users ON users.id = organization.organizer_id 
            WHERE events.id = eventId LIMIT 1`
        );
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_events_details`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetch_events_details(
                IN eventId INT, 
                IN userIdValue INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            SELECT 
                events.id as event_id, 
                event_name, 
                events.description, 
                DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date, 
                DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date, 
                start_at, end_at, 
                events.address, 
                events.latitude, 
                events.longitude,
                
                IF(IFNULL(SUM(events_tickets.quantity), 0) = 
                    IFNULL(SUM(events_tickets.booked_quantity), 0) + IFNULL(SUM(events_tickets.hold_quantity), 0),
                1, 0) as isSold,

                event_type, 
                events.currency_id, 
                events.time_zone, 
                IFNULL(MIN(events_tickets.price), 0) AS min_price,
                IFNULL(MAX(events_tickets.price), 0) AS max_price,
                organization.organization_name, 
                (
                    CASE WHEN object_id IS NOT NULL THEN 1 ELSE 0 END
                ) AS favourite_status, 
                events.cover_image, 
                users.id as organizer_id,
                users.user_image_relative_path AS organizer_image, 
                users.first_name, 
                users.last_name, 
                view_count 
            FROM events 
            LEFT JOIN events_tickets ON events_tickets.event_id = events.id AND events_tickets.status = 1
            LEFT JOIN organization ON organization.id = events.organization_id 
            LEFT JOIN users_favourites ON users_favourites.object_id = events.id 
                AND object_type = 1 
                AND users_favourites.user_id = userIdValue
            LEFT JOIN users ON users.id = organization.organizer_id 
            WHERE events.id = eventId LIMIT 1`
        );
    });
};
