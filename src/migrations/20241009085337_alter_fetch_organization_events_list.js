/**
 * fetch-count condition removed and simplyfy the query
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_organization_events_list`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_organization_events_list(
                IN organizationId BIGINT,
                IN customerId BIGINT,
                IN stagingStatus INT,
                IN limitValue INT,
                IN offsetValue INT
            )
        NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

        BEGIN
        DECLARE sql_query TEXT;

        -- Base SQL query
        SET @sql_query = '
            SELECT events.id, event_name, event_type,
                DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date,
                DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date,
                events.start_at, events.end_at, events.time_zone, 
                address, events.latitude, events.longitude,
                
                IF(
                    IFNULL(SUM(events_tickets.quantity),0) = 
                    IFNULL(SUM(events_tickets.booked_quantity),0) + IFNULL(SUM(events_tickets.hold_quantity),0), 
                1, 0) AS isSold,
                
                IF(users_favourites.object_id IS NOT NULL, 1, 0) AS favourite_status,
                events.currency_id, 
                IFNULL(MIN(events_tickets.price), 0) AS min_price,
                IFNULL(MAX(events_tickets.price), 0) AS max_price, 
                events.cover_image
            FROM events
            LEFT JOIN users_favourites 
                ON users_favourites.object_type = 1 
                AND users_favourites.user_id = ? 
                AND users_favourites.object_id = events.id
            LEFT JOIN events_tickets 
                ON events_tickets.event_id = events.id 
                AND events_tickets.status = 1
            WHERE events.organization_id = ? 
            AND events.status = 1 
            AND events.is_deleted = 0 ';

        -- Staging status conditions
        IF stagingStatus = 1 THEN
            SET @sql_query = CONCAT(@sql_query, ' AND events.end_date >= CURDATE() ');
        ELSEIF stagingStatus = 2 THEN
            SET @sql_query = CONCAT(@sql_query, ' AND events.end_date < CURDATE() ');
        END IF;

        -- Group by event ID, order by start date, and apply pagination
        SET @sql_query = CONCAT(@sql_query, ' 
            GROUP BY events.id 
            ORDER BY events.start_date ASC 
            LIMIT ? OFFSET ?');

        -- Prepare and execute the final query
        PREPARE final_query FROM @sql_query;

        SET @customerId = customerId;
        SET @organizationId = organizationId;
        SET @limitValue = limitValue;
        SET @offsetValue = offsetValue;

        EXECUTE final_query USING @customerId, @organizationId, @limitValue, @offsetValue;

        -- Clean up
        DEALLOCATE PREPARE final_query;
        END`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_organization_events_list`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_organization_events_list(
            IN organizationId INT,
            IN customerId INT,
            IN fetchCount INT, 
            IN stagingStatus INT, 
            IN limitValue INT, 
            IN offsetValue INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
BEGIN
DECLARE sql_query TEXT;

IF fetchCount = 1 THEN
    SET @sql_query = 'SELECT COUNT(DISTINCT events.id) AS event_count ';
ELSE
    SET @sql_query = CONCAT(
        'SELECT events.id, event_name, event_type, ',
        'DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date, ',
        'DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date, ',
        'events.start_at, events.end_at, events.time_zone, address, events.latitude, events.longitude, ',

        'IF(
            IFNULL(SUM(events_tickets.quantity),0) = 
            IFNULL(SUM(events_tickets.booked_quantity),0) + IFNULL(SUM(events_tickets.hold_quantity),0)
        ,1, 0) as isSold, ',
        
        'IF(users_favourites.object_id IS NOT NULL, 1, 0) AS favourite_status, ',
        'events.currency_id, IFNULL(MIN(et.price), 0) AS min_price, ',
        'IFNULL(MAX(et.price), 0) AS max_price, events.cover_image '
       
    );
END IF;

SET @sql_query = CONCAT(
    @sql_query, 
    'FROM events ',
    'LEFT JOIN users_favourites ON users_favourites.object_type = 1 AND ',
    'users_favourites.user_id = ', customerId, ' AND ',
    'users_favourites.object_id = events.id ',
    'LEFT JOIN events_tickets et ON et.event_id = events.id ',
    'LEFT JOIN events_tickets ON events_tickets.event_id = events.id AND events_tickets.status = 1 ',
    'WHERE events.organization_id = ', organizationId, ' AND events.status = 1 AND is_deleted = 0'
);


IF stagingStatus = 1 THEN -- FETCH UPCOMING EVENTS
    SET @sql_query = CONCAT(@sql_query, ' AND events.end_date >= CURDATE() ');
ELSEIF stagingStatus = 2 THEN -- FETCH PAST EVENTS
    SET @sql_query = CONCAT(@sql_query, ' AND events.end_date < CURDATE() ');  
END IF;


IF fetchCount != 1 THEN
    SET @sql_query = CONCAT(@sql_query, ' GROUP BY events.id ORDER BY events.start_date ASC ', ' LIMIT ', limitValue, ' OFFSET ', offsetValue);
END IF;

PREPARE final_query FROM @sql_query;
EXECUTE final_query;
DEALLOCATE PREPARE final_query;
END`);
    });
};