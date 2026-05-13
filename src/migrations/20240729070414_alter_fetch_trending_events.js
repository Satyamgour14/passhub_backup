/**
 * add check for inactive tickets
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_trending_events`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_trending_events(
                IN latitudeValue DECIMAL(11,8), 
                IN longitudeValue DECIMAL(11,8), 
                IN userIdValue INT, 
                IN limitValue INT, 
                IN offsetValue INT, 
                IN eventTypeValue VARCHAR(2), 
                IN startDateValue VARCHAR(12), 
                IN endDateValue VARCHAR(12), 
                IN distanceFromValue INT, 
                IN distanceToValue INT, 
                IN searchValue VARCHAR(100), 
                IN fetchCount INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
            DECLARE sql_query TEXT;

    IF fetchCount = 1 THEN
        SET @sql_query = 'SELECT COUNT(DISTINCT events.id) AS event_count ';
    ELSE
        SET @sql_query = CONCAT("
        SELECT
            events.id,
            event_name,
            event_type,
            DATE_FORMAT(events.start_date, '%Y-%m-%d') AS start_date,
            DATE_FORMAT(events.end_date, '%Y-%m-%d') AS end_date,
            events.time_zone,
            (SUM(events_tickets.booked_quantity) / SUM(events_tickets.quantity)) * 100 AS tickets_booking_percentage,
            events.address,
            events.latitude, 
            events.longitude,

            IF(
            	IFNULL(SUM(events_tickets.quantity),0) = 
                IFNULL(SUM(events_tickets.booked_quantity),0) + IFNULL(SUM(events_tickets.hold_quantity),0)
            ,1, 0) as isSold,
            
            IF(users_favourites.object_id IS NOT NULL, 1, 0) AS favourite_status,
            events.currency_id,
            IFNULL(MIN(et.price), 0) AS min_price,
            IFNULL(MAX(et.price), 0) AS max_price,
            events.cover_image,
            ROUND(6371 * 2 * ASIN(SQRT(POWER(SIN(RADIANS(events.latitude - ", latitudeValue, ") / 2), 2) + 
            COS(RADIANS(", latitudeValue, ")) * COS(RADIANS(events.latitude)) * 
            POWER(SIN(RADIANS(events.longitude - ", longitudeValue, ") / 2), 2))), 2) AS distance ");
    END IF;

    SET @sql_query = CONCAT(@sql_query, "FROM events
    LEFT JOIN users_favourites ON users_favourites.object_type = 1
    AND users_favourites.user_id = ", userIdValue, "
    AND users_favourites.object_id = events.id
    LEFT JOIN events_tickets et ON et.event_id = events.id
    LEFT JOIN events_tickets ON events_tickets.event_id = events.id AND events_tickets.status = 1
    WHERE events.status = 1 AND events.end_date >= CURRENT_DATE AND is_deleted = 0");

    IF eventTypeValue != '' THEN
        SET @sql_query = CONCAT(@sql_query, " AND events.event_type = '", eventTypeValue, "'");
    END IF;

    IF startDateValue != '' THEN
        SET @sql_query = CONCAT(@sql_query, " AND events.start_date >= '", startDateValue, "'");
    END IF;

    IF endDateValue != '' THEN
        SET @sql_query = CONCAT(@sql_query, " AND events.end_date <= '", endDateValue, "'");
    END IF;

    IF searchValue != '' THEN
        SET @sql_query = CONCAT(@sql_query, " AND (events.event_name LIKE '%", searchValue, "%' COLLATE utf8mb4_general_ci OR events.address LIKE '%", searchValue, "%' COLLATE utf8mb4_general_ci)");
    END IF;

    IF fetchCount != 1 THEN
        SET @sql_query = CONCAT(@sql_query, " GROUP BY events.id HAVING distance BETWEEN ", distanceFromValue, " AND ", distanceToValue, 
        " ORDER BY tickets_booking_percentage DESC, events.view_count DESC");
    ELSE
        SET @sql_query = CONCAT(@sql_query, " AND ROUND(6371 * 2 * ASIN(SQRT(POWER(SIN(RADIANS(events.latitude - ", latitudeValue, ") / 2), 2) + 
        COS(RADIANS(", latitudeValue, ")) * COS(RADIANS(events.latitude)) * 
        POWER(SIN(RADIANS(events.longitude - ", longitudeValue, ") / 2), 2))), 2) 
        BETWEEN ", distanceFromValue, " AND ", distanceToValue);
    END IF;

    IF fetchCount != 1 THEN
        SET @sql_query = CONCAT(@sql_query, " LIMIT ", limitValue, " OFFSET ", offsetValue);
    END IF;

    PREPARE final_query FROM @sql_query;
    EXECUTE final_query;
    DEALLOCATE PREPARE final_query;
END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_trending_events`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_trending_events(
                IN latitudeValue DECIMAL(11,8), 
                IN longitudeValue DECIMAL(11,8), 
                IN userIdValue INT, 
                IN limitValue INT, 
                IN offsetValue INT, 
                IN eventTypeValue VARCHAR(2), 
                IN startDateValue VARCHAR(12), 
                IN endDateValue VARCHAR(12), 
                IN distanceFromValue INT, 
                IN distanceToValue INT, 
                IN searchValue VARCHAR(100), 
                IN fetchCount INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
            DECLARE sql_query TEXT;

    IF fetchCount = 1 THEN
        SET @sql_query = 'SELECT COUNT(DISTINCT events.id) AS event_count ';
    ELSE
        SET @sql_query = CONCAT("
        SELECT
            events.id,
            event_name,
            event_type,
            DATE_FORMAT(events.start_date, '%Y-%m-%d') AS start_date,
            DATE_FORMAT(events.end_date, '%Y-%m-%d') AS end_date,
            events.time_zone,
            (SUM(events_tickets.booked_quantity) / SUM(events_tickets.quantity)) * 100 AS tickets_booking_percentage,
            events.address,
            events.latitude, 
            events.longitude,

            IF(
            	IFNULL(SUM(events_tickets.quantity),0) = 
                IFNULL(SUM(events_tickets.booked_quantity),0) + IFNULL(SUM(events_tickets.hold_quantity),0)
            ,1, 0) as isSold,
            
            IF(users_favourites.object_id IS NOT NULL, 1, 0) AS favourite_status,
            events.currency_id,
            IFNULL(MIN(events_tickets.price), 0) AS min_price,
            IFNULL(MAX(events_tickets.price), 0) AS max_price,
            events.cover_image,
            ROUND(6371 * 2 * ASIN(SQRT(POWER(SIN(RADIANS(events.latitude - ", latitudeValue, ") / 2), 2) + 
            COS(RADIANS(", latitudeValue, ")) * COS(RADIANS(events.latitude)) * 
            POWER(SIN(RADIANS(events.longitude - ", longitudeValue, ") / 2), 2))), 2) AS distance ");
    END IF;

    SET @sql_query = CONCAT(@sql_query, "FROM events
    LEFT JOIN users_favourites ON users_favourites.object_type = 1
    AND users_favourites.user_id = ", userIdValue, "
    AND users_favourites.object_id = events.id
    LEFT JOIN events_tickets ON events_tickets.event_id = events.id AND events_tickets.status = 1
    WHERE events.status = 1 AND events.end_date >= CURRENT_DATE AND is_deleted = 0");

    IF eventTypeValue != '' THEN
        SET @sql_query = CONCAT(@sql_query, " AND events.event_type = '", eventTypeValue, "'");
    END IF;

    IF startDateValue != '' THEN
        SET @sql_query = CONCAT(@sql_query, " AND events.start_date >= '", startDateValue, "'");
    END IF;

    IF endDateValue != '' THEN
        SET @sql_query = CONCAT(@sql_query, " AND events.end_date <= '", endDateValue, "'");
    END IF;

    IF searchValue != '' THEN
        SET @sql_query = CONCAT(@sql_query, " AND (events.event_name LIKE '%", searchValue, "%' COLLATE utf8mb4_general_ci OR events.address LIKE '%", searchValue, "%' COLLATE utf8mb4_general_ci)");
    END IF;

    IF fetchCount != 1 THEN
        SET @sql_query = CONCAT(@sql_query, " GROUP BY events.id HAVING distance BETWEEN ", distanceFromValue, " AND ", distanceToValue, 
        " ORDER BY tickets_booking_percentage DESC, events.view_count DESC");
    ELSE
        SET @sql_query = CONCAT(@sql_query, " AND ROUND(6371 * 2 * ASIN(SQRT(POWER(SIN(RADIANS(events.latitude - ", latitudeValue, ") / 2), 2) + 
        COS(RADIANS(", latitudeValue, ")) * COS(RADIANS(events.latitude)) * 
        POWER(SIN(RADIANS(events.longitude - ", longitudeValue, ") / 2), 2))), 2) 
        BETWEEN ", distanceFromValue, " AND ", distanceToValue);
    END IF;

    IF fetchCount != 1 THEN
        SET @sql_query = CONCAT(@sql_query, " LIMIT ", limitValue, " OFFSET ", offsetValue);
    END IF;

    PREPARE final_query FROM @sql_query;
    EXECUTE final_query;
    DEALLOCATE PREPARE final_query;
END`);
        });
};