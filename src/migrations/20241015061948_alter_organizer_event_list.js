/**
 * Trim search text
 * Full query parameterized
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS organizer_event_list`)
        .then(() => {
            return knex.raw(`
                CREATE PROCEDURE organizer_event_list(
                IN fetchEventType INT,
                IN searchText VARCHAR(255),
                IN organizer_id BIGINT,
                IN organization_id BIGINT,
                IN fetchOffset INT,
                IN fetchLimit INT
                )
                NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

                BEGIN

                DECLARE eventStatus INT;
                DECLARE sql_query TEXT;

                -- Determine event status based on fetchEventType
                IF fetchEventType = 0 THEN
                    SET @eventStatus = 0; -- DRAFT
                ELSE
                    SET @eventStatus = 1; -- PUBLISHED
                END IF;

                -- Base SQL query
                SET @sql_query = '
                    SELECT events.id AS event_id, 
                        events.event_name, 
                        events.address, 
                        events.latitude, 
                        events.longitude,
                        IFNULL(
                            IF(SUM(events_tickets.quantity) = SUM(events_tickets.booked_quantity) + SUM(events_tickets.hold_quantity), 1, 0), 0
                        ) AS isSold, 
                        events.event_type, 
                        events.cover_image,
                        events.time_zone,
                        events.start_at,
                        events.end_at,
                        DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date,
                        DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date,
                        events.currency_id,
                        MIN(events_tickets.price) AS min_price,
                        MAX(events_tickets.price) AS max_price,
                        SUM(events_tickets.booked_quantity) AS booked_tickets,
                        SUM(events_tickets.quantity - events_tickets.booked_quantity) AS remaining_quantity,
                        CONCAT(users.first_name, " ", users.last_name) AS created_by,
                        IF(users_favourites.object_id IS NOT NULL, 1, 0) AS favourite_status
                    FROM events
                    LEFT JOIN events_tickets ON events_tickets.event_id = events.id
                    LEFT JOIN users_favourites ON users_favourites.object_type = 1 
                        AND users_favourites.user_id = ? 
                        AND users_favourites.object_id = events.id
                    LEFT JOIN users ON users.id = events.created_by
                    WHERE events.status = ? 
                    AND events.is_deleted = 0 ';

                -- Add search text condition
                IF TRIM(searchText) != '' THEN
                    SET @sql_query = CONCAT(@sql_query, ' AND events.event_name LIKE ? ');
                END IF;

                -- Add organization ID condition
                IF organization_id IS NOT NULL THEN
                    SET @sql_query = CONCAT(@sql_query, ' AND events.organization_id = ', organization_id);
                END IF;

                -- Add event type filters (upcoming, past, live events)
                IF fetchEventType = 1 THEN
                    SET @sql_query = CONCAT(@sql_query, ' AND events.end_date >= CURDATE()');
                ELSEIF fetchEventType = 2 THEN
                    SET @sql_query = CONCAT(@sql_query, ' AND events.end_date < CURDATE()');
                ELSEIF fetchEventType = 3 THEN
                    SET @sql_query = CONCAT(@sql_query, ' AND events.start_date <= CURDATE() AND events.end_date >= CURDATE()');
                END IF;

                -- Group by event ID and order by conditions based on event type
                SET @sql_query = CONCAT(@sql_query, ' GROUP BY events.id');

                IF fetchEventType = 1 THEN
                    SET @sql_query = CONCAT(@sql_query, ' ORDER BY events.start_date ASC');
                ELSEIF fetchEventType = 2 THEN
                    SET @sql_query = CONCAT(@sql_query, ' ORDER BY events.end_date DESC');
                ELSEIF fetchEventType = 3 THEN
                    SET @sql_query = CONCAT(@sql_query, ' ORDER BY events.end_date ASC');
                ELSE
                    SET @sql_query = CONCAT(@sql_query, ' ORDER BY events.id DESC');
                END IF;

                -- Add pagination
                SET @sql_query = CONCAT(@sql_query, ' LIMIT ? OFFSET ?');

                -- Prepare and execute the final query
                PREPARE final_query FROM @sql_query;

                SET @organizerId = organizer_id;
                SET @fetchLimit = fetchLimit;
                SET @fetchOffset = fetchOffset;

                -- Handle the search text case
                IF TRIM(searchText) != '' THEN
                    SET @searchText = CONCAT('%', TRIM(searchText), '%');
                    EXECUTE final_query USING @organizerId, @eventStatus, @searchText, @fetchLimit, @fetchOffset;
                ELSE
                    EXECUTE final_query USING @organizerId, @eventStatus, @fetchLimit, @fetchOffset;
                END IF;

                -- Cleanup
                DEALLOCATE PREPARE final_query;
            END`);
        });

    };

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE organizer_event_list`)
    .then(() => {
        return knex.raw(`
            CREATE PROCEDURE organizer_event_list(
            IN fetchEventType INT, 
            IN searchText VARCHAR(255), 
            IN organizer_id BIGINT, 
            IN organization_id BIGINT, 
            IN fetchOffset INT, 
            IN fetchLimit INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        DECLARE eventStatus INT;
        DECLARE sql_query TEXT;
    
        IF fetchEventType = 0 THEN
            SET @eventStatus = 0; -- DRAFT
        ELSE
            SET @eventStatus = 1; -- PUBLISH
        END IF;
    
        SET @sql_query = 'SELECT events.id AS event_id, 
            events.event_name, 
            events.address, 
            events.latitude, 
            events.longitude,
            IF(SUM(events_tickets.quantity) = SUM(events_tickets.booked_quantity)+SUM(events_tickets.hold_quantity),1, 0) as isSold,
            events.event_type, 
            events.cover_image,
            events.time_zone,
            events.start_at,
            events.end_at,
            DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date,
            DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date,
            events.currency_id,
            MIN(events_tickets.price) AS min_price,
            MAX(events_tickets.price) AS max_price,
            SUM(events_tickets.booked_quantity) AS booked_tickets,
            SUM(events_tickets.quantity - events_tickets.booked_quantity) AS remaining_quantity,
            CONCAT(users.first_name, " ", users.last_name) AS created_by,
            CASE WHEN object_id IS NOT NULL THEN 1 ELSE 0 END AS favourite_status
            
        FROM events ';

        SET @sql_query = CONCAT(@sql_query,
            ' LEFT JOIN events_tickets ON events_tickets.event_id = events.id
            LEFT JOIN users_favourites ON users_favourites.object_type = 1 
            AND users_favourites.user_id = ', organizer_id, 
            ' AND users_favourites.object_id = events.id'
        );
    
        SET @sql_query = CONCAT(@sql_query, ' LEFT JOIN users ON users.id = events.created_by 
            WHERE events.status = ', @eventStatus, ' AND events.is_deleted = 0 ');
    
        IF searchText != '' THEN
            SET @sql_query = CONCAT(@sql_query, " AND events.event_name LIKE ? ");
        END IF; 
    
        IF organizer_id IS NOT NULL THEN
            SET @sql_query = CONCAT(@sql_query, " AND events.organization_id = ", organization_id, " ");
        END IF; 
    
        IF fetchEventType = 1 THEN -- FETCH UPCOMING EVENTS
            SET @sql_query = CONCAT(@sql_query, ' AND events.end_date >= CURDATE() ');
        ELSEIF fetchEventType = 2 THEN -- FETCH PAST EVENTS
            SET @sql_query = CONCAT(@sql_query, ' AND events.end_date < CURDATE() ');
        ELSEIF fetchEventType = 3 THEN -- FETCH LIVE EVENTS
            SET @sql_query = CONCAT(@sql_query, ' AND events.start_date <= CURDATE() AND events.end_date >= CURDATE() ');    
        END IF;

        SET @sql_query = CONCAT(@sql_query,' GROUP BY events.id ');

        IF fetchEventType = 1 THEN
            SET @sql_query = CONCAT(@sql_query, ' ORDER BY events.start_date ASC');
        ELSEIF fetchEventType = 2 THEN
            SET @sql_query = CONCAT(@sql_query, ' ORDER BY events.end_date DESC');
        ELSEIF fetchEventType = 3 THEN
            SET @sql_query = CONCAT(@sql_query, ' ORDER BY events.end_date ASC');    
        ELSE
            SET @sql_query = CONCAT(@sql_query, ' ORDER BY events.id DESC');
        END IF;

        SET @sql_query = CONCAT(@sql_query, ' LIMIT ', fetchLimit, ' OFFSET ', fetchOffset);

        PREPARE final_query FROM @sql_query;

        IF searchText != '' THEN
            SET @searchText = CONCAT('%',searchText,'%');
            EXECUTE final_query USING @searchText;
        ELSE
            EXECUTE final_query;
        END IF;

        DEALLOCATE PREPARE final_query;
    
    END
        `);
    });

};