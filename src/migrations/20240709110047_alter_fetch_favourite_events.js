/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_favourite_events`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_favourite_events(IN userIdValue INT, IN limitValue INT, IN offsetValue INT, IN fetchCount INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
        DECLARE sql_query TEXT;
        
        IF fetchCount = 1 THEN
            SET @sql_query = 
                'SELECT COUNT(object_id) AS event_id';
        ELSE
            SET @sql_query = 
                'SELECT 
                    object_id AS id, 
                    event_name, 
                    event_type, 
                    start_at,
                    end_at,
                    DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date, 
                    DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date, 
                    address, 
                    events.latitude, 
                    events.longitude,
                    IF(SUM(events_tickets.quantity) = SUM(events_tickets.booked_quantity)+SUM(events_tickets.hold_quantity),1, 0) as isSold,
                    
                    (CASE WHEN object_id IS NOT NULL THEN 1 ELSE 0 END) AS favourite_status, 
                    MIN(events_tickets.price) AS min_price, 
                    MAX(events_tickets.price) AS max_price, 
                    cover_image, currency_id';
        END IF;
        
        SET @sql_query = CONCAT(@sql_query, 
            ' FROM users_favourites LEFT JOIN events ON users_favourites.object_id = events.id');
            
        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query,
                ' LEFT JOIN events_tickets ON events_tickets.event_id = events.id');
        END IF;
        
        SET @sql_query = CONCAT(@sql_query, 
            ' WHERE user_id = ? AND object_type = 1');
                 
        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query,
                ' GROUP BY object_id 
                  ORDER BY added_datetime DESC');
        END IF;
        
        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', offsetValue);
        END IF;
        
        PREPARE final_query FROM @sql_query;
        
        SET @userIdValue = userIdValue;

        EXECUTE final_query USING @userIdValue;
        DEALLOCATE PREPARE final_query;
    END`);
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_favourite_events`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_favourite_events(IN userIdValue INT, IN limitValue INT, IN offsetValue INT, IN fetchCount INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
        DECLARE sql_query TEXT;
        
        IF fetchCount = 1 THEN
            SET @sql_query = 
                'SELECT COUNT(object_id) AS event_id';
        ELSE
            SET @sql_query = 
                'SELECT 
                    object_id AS id, 
                    event_name, 
                    event_type, 
                    start_at,
                    end_at,
                    DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date, 
                    DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date, 
                    address, (CASE WHEN object_id IS NOT NULL THEN 1 ELSE 0 END) AS favourite_status, 
                    MIN(events_tickets.price) AS min_price, 
                    MAX(events_tickets.price) AS max_price, 
                    cover_image, currency_id';
        END IF;
        
        SET @sql_query = CONCAT(@sql_query, 
            ' FROM users_favourites LEFT JOIN events ON users_favourites.object_id = events.id');
            
        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query,
                ' LEFT JOIN events_tickets ON events_tickets.event_id = events.id');
        END IF;
        
        SET @sql_query = CONCAT(@sql_query, 
            ' WHERE user_id = ? AND object_type = 1');
                 
        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query,
                ' GROUP BY object_id 
                  ORDER BY added_datetime DESC');
        END IF;
        
        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', offsetValue);
        END IF;
        
        PREPARE final_query FROM @sql_query;
        
        SET @userIdValue = userIdValue;

        EXECUTE final_query USING @userIdValue;
        DEALLOCATE PREPARE final_query;
    END`);
    })
};
