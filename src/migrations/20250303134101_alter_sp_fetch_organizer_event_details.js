/**
 * calculate total_amount from booking table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_organizer_event_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_organizer_event_details(
            IN eventID INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        SELECT events.cover_image,
            events.organization_id,
            events.id AS event_id,
            events.event_name,
            events.description,
            events.status,
            events.is_deleted,
            events.address,
            events.latitude,
            events.longitude,
            events.start_at,
            events.end_at,
            events.time_zone,
            events.event_type,
            events.fund_released,
            DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date,
            DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date,
            events.currency_id,
            MIN(events_tickets.price) AS min_price,
            MAX(events_tickets.price) AS max_price,
            CONCAT(users.first_name, " ", users.last_name) AS created_by_name,
            SUM(events_tickets.quantity) - COALESCE(SUM(events_tickets.booked_quantity), 0) AS remaining_count,
            (SELECT SUM(b.total_quantity * b.price_of_ticket)
                FROM events e
                INNER JOIN bookings b ON b.event_id = e.id
                INNER JOIN users_bookings ub ON ub.booking_id = b.booking_id AND ub.booking_status = 1
                WHERE e.id = eventID
            ) AS total_amount,

            CASE
                WHEN events.status = 0 THEN 0
                WHEN events.status = 1 AND end_date >=  CURDATE() THEN 1
                WHEN events.status = 1 AND end_date < CURDATE() THEN 2
            END AS event_status

        FROM events
            LEFT JOIN events_tickets ON events_tickets.event_id = events.id
            LEFT JOIN users ON users.id = events.created_by

        WHERE events.id = eventID;

        END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_organizer_event_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_organizer_event_details(
        IN eventID INT
    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
    BEGIN
    SELECT events.cover_image,
        events.organization_id,
        events.id AS event_id,
        events.event_name,
        events.description,
        events.status,
        events.is_deleted,
        events.address,
        events.latitude,
        events.longitude,
        events.start_at,
        events.end_at,
        events.time_zone,
        events.event_type,
        events.fund_released,
        DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date,
        DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date,
        events.currency_id,
        MIN(events_tickets.price) AS min_price,
        MAX(events_tickets.price) AS max_price,
        CONCAT(users.first_name, " ", users.last_name) AS created_by_name,
        SUM(events_tickets.quantity) - COALESCE(SUM(events_tickets.booked_quantity), 0) AS remaining_count,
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

    END`);
        });
};
