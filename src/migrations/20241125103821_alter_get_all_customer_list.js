/**
 * modified support quote(') in searchValue
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_all_customer_list`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_all_customer_list(
                IN searchValue VARCHAR(100), 
                IN currentTimeValue DATE, 
                IN limitValue INT, 
                IN offsetValue INT, 
                IN fetchCount INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN
                DECLARE sql_query TEXT;
                
                IF fetchCount = 1 THEN
                    SET @sql_query = ' SELECT COUNT(users.id) AS customerCount ';
                ELSE
                    SET @sql_query = '
                        SELECT
                            users.id,
                            CONCAT(users.first_name, " ", users.last_name) AS name,
                            users.email,
                            COUNT(DISTINCT bookings.event_id) AS joinEvent,
                            COUNT(DISTINCT events.id) AS upcomingEvents,
                            COUNT(DISTINCT users_favourites.object_id) AS favouriteCount,
                            users.status,
                            users.user_image_relative_path AS image
                        ';
                END IF;

                SET @sql_query = CONCAT(@sql_query, ' FROM users ');
                
                IF fetchCount != 1 THEN
                    SET @sql_query = CONCAT(@sql_query, "
                        LEFT JOIN users_bookings ON users_bookings.user_id = users.id AND users_bookings.booking_status = 1
                        LEFT JOIN bookings ON bookings.booking_id = users_bookings.booking_id
                        LEFT JOIN events ON events.id = bookings.event_id AND end_date >= ? 
                        LEFT JOIN users_favourites ON users_favourites.user_id = users.id AND object_type = 2
                    ");
                END IF;

                SET @sql_query = CONCAT(@sql_query, '
                    WHERE users.user_type = 1 AND users.is_default_user = 0 AND users.is_deleted = 0 
                ');
                
                IF searchValue IS NOT NULL AND searchValue != '' THEN
                    SET @sql_query = CONCAT(@sql_query, ' 
                        AND ( CONCAT(users.first_name, " ", users.last_name) LIKE ? OR users.email LIKE ? ) 
                    ');
                END IF;
                
                IF fetchCount != 1 THEN
                    SET @sql_query = CONCAT(@sql_query, " GROUP BY users.id ORDER BY users.id DESC  LIMIT ? OFFSET ?");
                END IF;

                PREPARE final_query FROM @sql_query;
                SET @currentTimeValue = currentTimeValue;
                SET @limitValue = limitValue;
                SET @offsetValue = offsetValue;

                IF searchValue IS NOT NULL AND searchValue != '' THEN
                    SET @searchValue = CONCAT('%', searchValue, '%');

                    IF fetchCount != 1 THEN
                        EXECUTE final_query USING  @currentTimeValue, @searchValue, @searchValue, @limitValue, @offsetValue;
                    ELSE
                        EXECUTE final_query USING  @searchValue, @searchValue;
                    END IF;

                ELSE

                    IF fetchCount != 1 THEN
                        EXECUTE final_query USING @currentTimeValue, @limitValue, @offsetValue;
                    ELSE
                        EXECUTE final_query;
                    END IF;

                END IF;

                DEALLOCATE PREPARE final_query;
            END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE get_all_customer_list`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_all_customer_list(
            IN searchValue VARCHAR(100), 
            IN currentTimeValue DATE, 
            IN limitValue INT, 
            IN offsetValue INT, 
            IN fetchCount INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        DECLARE sql_query TEXT;
        
        IF fetchCount = 1 THEN
            SET @sql_query = ' SELECT COUNT(users.id) AS customerCount ';
        ELSE
            SET @sql_query = '
                SELECT
                    users.id,
                    CONCAT(users.first_name, " ", users.last_name) AS name,
                    users.email,
                    COUNT(DISTINCT bookings.event_id) AS joinEvent,
                    COUNT(DISTINCT events.id) AS upcomingEvents,
                    COUNT(DISTINCT users_favourites.object_id) AS favouriteCount,
                    users.status,
                    users.user_image_relative_path AS image
                ';
        END IF;
    
        SET @sql_query = CONCAT(@sql_query, ' FROM users ');
        
        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query, "
                LEFT JOIN users_bookings ON users_bookings.user_id = users.id AND users_bookings.booking_status = 1
                LEFT JOIN bookings ON bookings.booking_id = users_bookings.booking_id
                LEFT JOIN events ON events.id = bookings.event_id AND end_date >= ", currentTimeValue, "
                LEFT JOIN users_favourites ON users_favourites.user_id = users.id AND object_type = 2
            ");
        END IF;
    
        SET @sql_query = CONCAT(@sql_query, '
            WHERE users.user_type = 1 AND users.is_default_user = 0 AND users.is_deleted = 0 
        ');
        
        IF searchValue != '' THEN
            SET @sql_query = CONCAT(@sql_query, " 
                AND (
                    CONCAT(users.first_name, ' ', users.last_name) LIKE CONCAT('%", searchValue, "%')
                    OR users.email LIKE '%", searchValue, "%'
                ) 
            ");
        END IF;
        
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