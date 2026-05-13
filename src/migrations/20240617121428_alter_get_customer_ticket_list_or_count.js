/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS get_customer_ticket_list_or_count`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE get_customer_ticket_list_or_count(IN fetchTicketType INT, IN userId INT, IN fetchCount INT, IN transactionDate DATE, IN fetchOffset INT, IN fetchLimit INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
                DECLARE sql_query TEXT;
         
                 IF fetchCount = 1 THEN
                     SET @sql_query = 'SELECT COUNT(DISTINCT users_bookings.booking_id) AS ticketCount FROM users_bookings ';
                 ELSE
                     SET @sql_query = 'SELECT 
                        users_bookings.booking_id AS bookingId,
                        events.event_name AS eventName,
                        DATE_FORMAT(events.start_date, "%Y-%m-%d") AS startDate,
                        DATE_FORMAT(events.end_date, "%Y-%m-%d") AS endDate,
                        events.start_at AS eventStartAt,
                        events.end_at AS eventEndAt,
                        events.event_type as eventType,
                        events.address,
                        events.latitude,
                        events.longitude,
                        bookings.total_quantity AS totalQuantity,
                        users_transactions.transaction_type AS transactionType,
                        currency_id AS currencyId,
                        users_transactions.amount AS amount,
                        users_transactions.processing_fee AS processingFee,
                        users_transactions.total_amount AS totalAmount,
                        users_transactions.transaction_datetime AS transactionDateTime 
                    FROM users_bookings';
     
                 END IF;
 
                 SET @sql_query = CONCAT(@sql_query, ' LEFT JOIN bookings ON users_bookings.booking_id = bookings.booking_id');
                
                 SET @sql_query = CONCAT(@sql_query,' INNER JOIN events ON events.id = bookings.event_id '); 
 
                 SET @sql_query = CONCAT(@sql_query,' INNER JOIN users_transactions ON users_transactions.id = users_bookings.transaction_id ');
 
 
                 IF fetchTicketType = 2 THEN -- FETCH UPCOMING TICKETS
                 SET @sql_query = CONCAT(@sql_query, ' AND events.end_date >= CURDATE() ');
                 ELSEIF fetchTicketType = 3 THEN -- FETCH PAST TICKETS
                     SET @sql_query = CONCAT(@sql_query, ' AND events.end_date < CURDATE() ');
                 END IF;
 
                 SET @sql_query = CONCAT(@sql_query, 'WHERE users_bookings.user_id = ? AND users_bookings.booking_status = 1' );
 
 
                 IF transactionDate IS NOT NULL THEN
                     SET @sql_query = CONCAT(@sql_query, ' AND DATE(users_transactions.transaction_datetime) = ''', transactionDate, '''');
                 END IF;
 
                 SET @sql_query = CONCAT(@sql_query,' GROUP BY users_bookings.booking_id ');
 
                 IF fetchCount != 1 THEN
                 SET @sql_query = CONCAT(@sql_query, ' ORDER BY users_bookings.booking_id DESC');
 
                 SET @sql_query = CONCAT(@sql_query, ' LIMIT ', fetchLimit, ' OFFSET ', fetchOffset);
                 END IF;
                 PREPARE final_query FROM @sql_query;
                 SET @userIdValue = userId;
     
                 EXECUTE final_query USING @userIdValue;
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
    return knex.raw(`DROP PROCEDURE get_customer_ticket_list_or_count`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE get_customer_ticket_list_or_count
         (
             IN fetchTicketType INT, 
             IN userId INT, 
             IN fetchCount INT, 
             IN transactionDate DATE, 
             IN fetchOffset INT, 
             IN fetchLimit INT
             ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
     
             BEGIN
                 DECLARE sql_query TEXT;
         
                 IF fetchCount = 1 THEN
                     SET @sql_query = 'SELECT COUNT(DISTINCT users_bookings.booking_id) AS ticketCount FROM users_bookings ';
                 ELSE
                     SET @sql_query = 'SELECT 
                        users_bookings.booking_id AS bookingId,
                        events.event_name AS eventName,
                        DATE_FORMAT(events.start_date, "%Y-%m-%d") AS startDate,
                        DATE_FORMAT(events.end_date, "%Y-%m-%d") AS endDate,
                        events.start_at AS eventStartAt,
                        events.end_at AS eventEndAt,
                        events.address,
                        events.latitude,
                        events.longitude,
                        bookings.total_quantity AS totalQuantity,
                        users_transactions.transaction_type AS transactionType,
                        currency_id AS currencyId,
                        users_transactions.amount AS amount,
                        users_transactions.processing_fee AS processingFee,
                        users_transactions.total_amount AS totalAmount,
                        users_transactions.transaction_datetime AS transactionDateTime 
                    FROM users_bookings';
     
                 END IF;
 
                 SET @sql_query = CONCAT(@sql_query, ' LEFT JOIN bookings ON users_bookings.booking_id = bookings.booking_id');
                
                 SET @sql_query = CONCAT(@sql_query,' INNER JOIN events ON events.id = bookings.event_id '); 
 
                 SET @sql_query = CONCAT(@sql_query,' INNER JOIN users_transactions ON users_transactions.id = users_bookings.transaction_id ');
 
 
                 IF fetchTicketType = 2 THEN -- FETCH UPCOMING TICKETS
                 SET @sql_query = CONCAT(@sql_query, ' AND events.end_date >= CURDATE() ');
                 ELSEIF fetchTicketType = 3 THEN -- FETCH PAST TICKETS
                     SET @sql_query = CONCAT(@sql_query, ' AND events.end_date < CURDATE() ');
                 END IF;
 
                 SET @sql_query = CONCAT(@sql_query, 'WHERE users_bookings.user_id = ? AND users_bookings.booking_status = 1' );
 
 
                 IF transactionDate IS NOT NULL THEN
                     SET @sql_query = CONCAT(@sql_query, ' AND DATE(users_transactions.transaction_datetime) = ''', transactionDate, '''');
                 END IF;
 
                 SET @sql_query = CONCAT(@sql_query,' GROUP BY users_bookings.booking_id ');
 
                 IF fetchCount != 1 THEN
                 SET @sql_query = CONCAT(@sql_query, ' ORDER BY users_bookings.booking_id DESC');
 
                 SET @sql_query = CONCAT(@sql_query, ' LIMIT ', fetchLimit, ' OFFSET ', fetchOffset);
                 END IF;
                 PREPARE final_query FROM @sql_query;
                 SET @userIdValue = userId;
     
                 EXECUTE final_query USING @userIdValue;
                 DEALLOCATE PREPARE final_query;
             
             END`
            )
        })

};