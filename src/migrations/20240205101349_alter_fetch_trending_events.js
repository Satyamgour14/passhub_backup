/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_trending_events`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_trending_events(IN latitudeValue DECIMAL(11,8), IN longitudeValue DECIMAL(11,8), IN userIdValue INT, IN limitValue INT, IN offsetValue INT, IN eventTypeValue VARCHAR(2), IN startDateValue VARCHAR(12), IN endDateValue VARCHAR(12), IN distanceFromValue INT, IN distanceToValue INT, IN searchValue VARCHAR(100)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT
                events.id,
                event_name,
                event_type,
                DATE_FORMAT(events.start_date, "%Y-%m-%d") as start_date,
                DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date,
                (SUM(events_tickets.booked_quantity) / SUM(events_tickets.quantity)) * 100 AS tickets_booking_percentage,
                address,
                IF(users_favourites.object_id IS NOT NULL, 1, 0) AS favourite_status,
                IFNULL(MIN(events_tickets.price), 0) AS min_price,
                IFNULL(MAX(events_tickets.price), 0) AS max_price,
                events.cover_image,
                ROUND(
                    6371 * 2 * ASIN(SQRT(
                        POWER(SIN(RADIANS(events.latitude - latitudeValue) / 2), 2) +
                        COS(RADIANS(latitudeValue)) * COS(RADIANS(events.latitude)) *
                        POWER(SIN(RADIANS(events.longitude - longitudeValue) / 2), 2)
                    )),
                    2
                ) AS distance
            FROM
                events
            LEFT JOIN
                users_favourites ON users_favourites.object_type = 1
                AND users_favourites.user_id = userIdValue
                AND users_favourites.object_id = events.id
            LEFT JOIN
                events_tickets ON events_tickets.event_id = events.id
            WHERE
                events.status = 1 AND events.end_date >= CURRENT_DATE AND is_deleted = 0
                AND (
                    (eventTypeValue = '' OR events.event_type = eventTypeValue)
                    AND (startDateValue = '' OR endDateValue = '' OR (events.start_date BETWEEN startDateValue AND endDateValue))
                    AND (searchValue = '' OR events.event_name 
                        LIKE CONCAT('%', searchValue, '%') COLLATE utf8mb4_general_ci OR events.address LIKE CONCAT('%', searchValue, '%') COLLATE utf8mb4_general_ci )
                )
            GROUP BY
                events.id
            HAVING
                distance BETWEEN distanceFromValue AND distanceToValue
            ORDER BY
                tickets_booking_percentage DESC,
                events.view_count DESC
            LIMIT
                limitValue OFFSET offsetValue`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_trending_events`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_trending_events(IN latitudeValue DECIMAL(11,8), IN longitudeValue DECIMAL(11,8), IN userIdValue INT, IN limitValue INT, IN offsetValue INT, IN eventTypeValue VARCHAR(2), IN startDateValue VARCHAR(12), IN endDateValue VARCHAR(12), IN distanceFromValue INT, IN distanceToValue INT, IN searchValue VARCHAR(100)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT
                events.id,
                event_name,
                event_type,
                DATE_FORMAT(events.start_date, "%Y-%m-%d") as start_date,
                DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date,
                (SUM(events_tickets.booked_quantity) / SUM(events_tickets.quantity)) * 100 AS tickets_booking_percentage,
                address,
                IF(users_favourites.object_id IS NOT NULL, 1, 0) AS favourite_status,
                IFNULL(MIN(events_tickets.price), 0) AS min_price,
                IFNULL(MAX(events_tickets.price), 0) AS max_price,
                events.cover_image,
                ROUND(
                    6371 * 2 * ASIN(SQRT(
                        POWER(SIN(RADIANS(events.latitude - latitudeValue) / 2), 2) +
                        COS(RADIANS(latitudeValue)) * COS(RADIANS(events.latitude)) *
                        POWER(SIN(RADIANS(events.longitude - longitudeValue) / 2), 2)
                    )),
                    2
                ) AS distance
            FROM
                events
            LEFT JOIN
                users_favourites ON users_favourites.object_type = 1
                AND users_favourites.user_id = userIdValue
                AND users_favourites.object_id = events.id
            LEFT JOIN
                events_tickets ON events_tickets.event_id = events.id
            WHERE
                events.status = 1
                AND (
                    (eventTypeValue = '' OR events.event_type = eventTypeValue)
                    AND (startDateValue = '' OR endDateValue = '' OR (events.start_date BETWEEN startDateValue AND endDateValue))
                    AND (searchValue = '' OR events.event_name 
                        LIKE CONCAT('%', searchValue, '%') COLLATE utf8mb4_general_ci OR events.address LIKE CONCAT('%', searchValue, '%') COLLATE utf8mb4_general_ci )
                )
            GROUP BY
                events.id
            HAVING
                distance BETWEEN distanceFromValue AND distanceToValue
            ORDER BY
                tickets_booking_percentage DESC,
                events.view_count DESC
            LIMIT
                limitValue OFFSET offsetValue`
                );
        });
};