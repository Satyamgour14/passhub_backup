/**
 * due to changes in user_bookings table's structure need to join with bookings table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_organizer_favourites`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_organizer_favourites(
                IN organizerIdValue BIGINT, 
                IN limitValue INT, 
                IN offsetValue INT, 
                IN fetchCount INT, 
                IN currentDateValue DATE
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN
            
            DECLARE sql_query TEXT;
            
            IF fetchCount = 1 THEN
                SET @sql_query = ' SELECT COUNT(user_id) AS favouriteCount ';
            ELSE
                SET @sql_query = '
                    SELECT
                        users.id,
                        CONCAT(users.first_name, " ", users.last_name) AS name,
                        users.email,
                        COUNT(DISTINCT bookings.event_id) AS joinEvent,
                        COUNT(DISTINCT events.id) AS upcomingEvents,
                        COUNT(DISTINCT users_favourites.object_id) AS favouriteCount,
                        users.user_image_relative_path AS image
                    ';
            END IF;
        
            SET @sql_query = CONCAT(@sql_query, ' FROM users_favourites ');
            
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, "
                    LEFT JOIN users ON users.id = users_favourites.user_id 
                        AND users.is_default_user = 0 
                        AND users.status = 1 
                        AND users.is_deleted = 0
                    LEFT JOIN users_bookings ON users_bookings.user_id = users.id 
                        AND users_bookings.booking_status = 1
                    LEFT JOIN bookings ON bookings.booking_id = users_bookings.booking_id
                    LEFT JOIN events ON events.id = bookings.event_id 
                        AND end_date >= ", currentDateValue, "
                ");
            END IF;
        
            SET @sql_query = CONCAT(@sql_query, '
                WHERE object_type = 2 AND object_id = ', organizerIdValue, '
            ');
            
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, " GROUP BY users.id ORDER BY users.id DESC");
            END IF;
            
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', offsetValue);
            END IF;
        
            PREPARE final_query FROM @sql_query;
            EXECUTE final_query;
            DEALLOCATE PREPARE final_query;
        END`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE get_organizer_favourites`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_organizer_favourites(IN organizerIdValue INT, IN limitValue INT, IN offsetValue INT, IN fetchCount INT, IN currentDateValue DATE) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
        DECLARE sql_query TEXT;
        
        IF fetchCount = 1 THEN
            SET @sql_query = ' SELECT COUNT(user_id) AS favouriteCount ';
        ELSE
            SET @sql_query = '
                SELECT
                    users.id,
                    CONCAT(users.first_name, " ", users.last_name) AS name,
                    users.email,
                    COUNT(DISTINCT users_bookings.event_id) AS joinEvent,
                    COUNT(DISTINCT events.id) AS upcomingEvents,
                    COUNT(DISTINCT users_favourites.object_id) AS favouriteCount,
                    users.user_image_relative_path AS image
                ';
        END IF;
    
        SET @sql_query = CONCAT(@sql_query, ' FROM users_favourites ');
        
        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query, "
                LEFT JOIN users ON users.id = users_favourites.user_id AND users.is_default_user = 0 AND users.status = 1 AND users.is_deleted = 0                   
                LEFT JOIN users_bookings ON users_bookings.user_id = users.id AND users_bookings.booking_status = 1
                LEFT JOIN events ON events.id = users_bookings.event_id AND end_date >= ", currentDateValue, "
            ");
        END IF;
    
        SET @sql_query = CONCAT(@sql_query, '
            WHERE object_type = 2 AND object_id = ', organizerIdValue, '
        ');
        
        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query, " GROUP BY users.id ORDER BY users.id DESC");
        END IF;
        
        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', offsetValue);
        END IF;
    
        PREPARE final_query FROM @sql_query;
        EXECUTE final_query;
        DEALLOCATE PREPARE final_query;
    END`);
    });
};
