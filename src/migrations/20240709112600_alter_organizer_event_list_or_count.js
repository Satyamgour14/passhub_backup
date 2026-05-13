/**
 * Modified with increase a check of live events.
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS organizer_event_list_or_count`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE organizer_event_list_or_count(IN fetchEventType INT, IN fetchCount INT, IN searchText VARCHAR(255), IN organizer_id INT, IN organization_id INT, IN fetchOffset INT, IN fetchLimit INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
            
            DECLARE eventStatus INT;
            DECLARE sql_query TEXT;
        
            IF fetchEventType = 0 THEN
                SET @eventStatus = 0; -- DRAFT
            ELSE
                SET @eventStatus = 1; -- PUBLISH
            END IF;
        
            IF fetchCount = 1 THEN
                SET @sql_query = 'SELECT COUNT(events.id) AS event_count FROM events ';
            ELSE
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
            END IF;
        
            SET @sql_query = CONCAT(@sql_query, ' LEFT JOIN users ON users.id = events.created_by 
                WHERE events.status = ', @eventStatus, ' AND events.is_deleted = 0 ');
        
            IF searchText != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND events.event_name LIKE '%", searchText, "%' ");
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

            IF fetchCount != 1 THEN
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
            END IF;

            
            PREPARE final_query FROM @sql_query;
            EXECUTE final_query;
            DEALLOCATE PREPARE final_query;
        
        END`
            );
        });

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE organizer_event_list_or_count`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE organizer_event_list_or_count(IN fetchEventType INT, IN fetchCount INT, IN searchText VARCHAR(255), IN organizer_id INT, IN organization_id INT, IN fetchOffset INT, IN fetchLimit INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
            
            DECLARE eventStatus INT;
            DECLARE sql_query TEXT;
        
            IF fetchEventType = 0 THEN
                SET @eventStatus = 0; -- DRAFT
            ELSE
                SET @eventStatus = 1; -- PUBLISH
            END IF;
        
            IF fetchCount = 1 THEN
                SET @sql_query = 'SELECT COUNT(events.id) AS event_count FROM events ';
            ELSE
                SET @sql_query = 'SELECT events.id AS event_id, 
                    events.event_name, 
                    events.address, 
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
            END IF;
        
            SET @sql_query = CONCAT(@sql_query, ' LEFT JOIN users ON users.id = events.created_by 
                WHERE events.status = ', @eventStatus, ' AND events.is_deleted = 0 ');
        
            IF searchText != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND events.event_name LIKE '%", searchText, "%' ");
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

            IF fetchCount != 1 THEN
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
            END IF;

            
            PREPARE final_query FROM @sql_query;
            EXECUTE final_query;
            DEALLOCATE PREPARE final_query;
        
        END`
            );
        })

};