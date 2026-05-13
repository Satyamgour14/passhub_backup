/**
 * due to changes in user_bookings table's structure need to join with bookings table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_customer_events`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_customer_events(
                IN customerIdValue BIGINT, 
                IN limitValue INT, 
                IN offsetValue INT, 
                IN fetchCount INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN
            DECLARE sql_query TEXT;
            
            IF fetchCount = 1 THEN
                SET @sql_query = ' SELECT COUNT(DISTINCT bookings.event_id) AS customerEventCount ';
            ELSE
                SET @sql_query = '
                    SELECT 
                        events.id,
                        events.event_name AS eventName,
                        events.address AS location,
                        IFNULL(MIN(events_tickets.price), 0) minPrice,
                        IFNULL(MAX(events_tickets.price), 0) maxPrice,
                        SUM(
                            DISTINCT events_tickets.price * events_tickets.booked_quantity
                        ) AS totalPrice,
                        events.start_date as startDate,
                        events.end_date as endDate,
                        events.start_at as startAt,
                        events.end_at as endAt,
                        events.fund_released AS fundReleased,
                        CONCAT(
                            users.first_name,
                            " ",
                            users.last_name
                        ) AS organizerName,
                        currency_meta.currency_symbol as currencySymbol,
                        events.time_zone as timeZone,
                        events.cover_image AS coverImage
                    ';
            END IF;
        
            SET @sql_query = CONCAT(@sql_query, 'FROM events 
                LEFT JOIN bookings ON bookings.event_id = events.id
                LEFT JOIN users_bookings ON users_bookings.booking_id = bookings.booking_id ');
        
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, 'LEFT JOIN events_tickets ON events_tickets.event_id = events.id
                    LEFT JOIN users ON users.id = events.organizer_id 
                    LEFT JOIN currency_meta ON currency_meta.id = events.currency_id');
            END IF;
        
            SET @sql_query = CONCAT(@sql_query, '
                WHERE
                        users_bookings.user_id = ', customerIdValue, ' AND users_bookings.booking_status = 1 ');
            
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, " GROUP BY bookings.event_id ORDER BY bookings.booking_id DESC");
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
    return knex.raw(`DROP PROCEDURE get_customer_events`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_customer_events(IN customerIdValue INT, IN limitValue INT, IN offsetValue INT, IN fetchCount INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
            DECLARE sql_query TEXT;
            
            IF fetchCount = 1 THEN
                SET @sql_query = ' SELECT COUNT(DISTINCT users_bookings.event_id) AS customerEventCount ';
            ELSE
                SET @sql_query = '
                    SELECT 
                        events.id,
                        events.event_name AS eventName,
                        events.address AS location,
                        IFNULL(MIN(events_tickets.price), 0) minPrice,
                        IFNULL(MAX(events_tickets.price), 0) maxPrice,
                        SUM(
                            DISTINCT events_tickets.price * events_tickets.booked_quantity
                        ) AS totalPrice,
                        events.start_date as startDate,
                        events.end_date as endDate,
                        events.start_at as startAt,
                        events.end_at as endAt,
                        events.fund_released AS fundReleased,
                        CONCAT(
                            users.first_name,
                            " ",
                            users.last_name
                        ) AS organizerName,
                        currency_meta.currency_symbol as currencySymbol,
                        events.time_zone as timeZone,
                        events.cover_image AS coverImage
                    ';
            END IF;
        
            SET @sql_query = CONCAT(@sql_query, 'FROM events LEFT JOIN users_bookings ON users_bookings.event_id = events.id ');
        
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, 'LEFT JOIN events_tickets ON events_tickets.event_id = events.id
                    LEFT JOIN users ON users.id = events.organizer_id 
                    LEFT JOIN currency_meta ON currency_meta.id = events.currency_id
                                        ');
            END IF;
        
            SET @sql_query = CONCAT(@sql_query, '
                WHERE
                        users_bookings.user_id = ', customerIdValue, ' AND users_bookings.booking_status = 1 ');
            
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, " GROUP BY users_bookings.event_id ORDER BY users_bookings.booking_id DESC");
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
