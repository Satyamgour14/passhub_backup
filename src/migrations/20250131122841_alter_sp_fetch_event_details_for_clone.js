/**
 * fetch countryCode & stateCode 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_event_details_for_clone`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_event_details_for_clone(
            IN eventID INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        SELECT events.cover_image,
            events.organization_id,
            events.id AS event_id,
            events.organizer_id,
            events.created_by,
            events.event_name,
            events.description,
            events.status,
            events.event_type,
            events.address,
            events.countryCode,
            events.stateCode,
            events.latitude,
            events.longitude,
            events.start_at,
            events.end_at,
            events.time_zone,
            DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date,
            DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date,
            events.currency_id,
            MIN(events_tickets.price) AS min_price,
            MAX(events_tickets.price) AS max_price,
            CONCAT(users.first_name, " ", users.last_name) AS created_by_name,
            SUM(events_tickets.quantity) - COALESCE(SUM(events_tickets.booked_quantity), 0) AS remaining_quantity,
            SUM(events_tickets.price * events_tickets.booked_quantity) AS total_amount,

            CASE
                WHEN events.status = 0 THEN 0
                WHEN events.status = 1 AND end_date >=  CURDATE() THEN 1
                WHEN events.status = 1 AND end_date < CURDATE() THEN 2
            END AS event_status

        FROM events
            LEFT JOIN events_tickets ON events_tickets.event_id = events.id
            LEFT JOIN users ON users.id = events.created_by

        WHERE events.id = eventID;

        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_event_details_for_clone`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_event_details_for_clone(
            IN eventID INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        SELECT events.cover_image,
            events.organization_id,
            events.id AS event_id,
            events.organizer_id,
            events.created_by,
            events.event_name,
            events.description,
            events.status,
            events.event_type,
            events.address,
            events.latitude,
            events.longitude,
            events.start_at,
            events.end_at,
            events.time_zone,
            DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date,
            DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date,
            events.currency_id,
            MIN(events_tickets.price) AS min_price,
            MAX(events_tickets.price) AS max_price,
            CONCAT(users.first_name, " ", users.last_name) AS created_by_name,
            SUM(events_tickets.quantity) - COALESCE(SUM(events_tickets.booked_quantity), 0) AS remaining_quantity,
            SUM(events_tickets.price * events_tickets.booked_quantity) AS total_amount,

            CASE
                WHEN events.status = 0 THEN 0
                WHEN events.status = 1 AND end_date >=  CURDATE() THEN 1
                WHEN events.status = 1 AND end_date < CURDATE() THEN 2
            END AS event_status

        FROM events
            LEFT JOIN events_tickets ON events_tickets.event_id = events.id
            LEFT JOIN users ON users.id = events.created_by

        WHERE events.id = eventID;

        END`)
    });
};
