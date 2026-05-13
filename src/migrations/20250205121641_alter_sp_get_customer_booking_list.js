/**
 * Rename otherTaxes filed to taxes
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_customer_booking_list`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_customer_booking_list(
            IN fetchTicketType INT,
            IN userId BIGINT,
            IN transactionDate DATE,
            IN fetchOffset INT,
            IN fetchLimit INT
        )
        NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

        BEGIN
        DECLARE sql_query TEXT;

        -- Base query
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
            SUM(bookings.total_quantity) AS totalQuantity,
            users_transactions.transaction_type AS transactionType,
            currency_id AS currencyId,
            users_transactions.amount AS amount,
            users_transactions.processing_fee AS processingFee,
            users_transactions.taxes,
            users_transactions.total_amount AS totalAmount,
            users_transactions.transaction_datetime AS transactionDateTime 
        FROM users_bookings
        LEFT JOIN bookings ON users_bookings.booking_id = bookings.booking_id
        INNER JOIN events ON events.id = bookings.event_id 
        INNER JOIN users_transactions ON users_transactions.id = users_bookings.transaction_id 
        WHERE users_bookings.user_id = ? AND users_bookings.booking_status = 1 ';

        -- Handle Ticket Type: 2 for upcoming, 3 for past
        IF fetchTicketType = 2 THEN
            SET @sql_query = CONCAT(@sql_query, ' AND events.end_date >= CURDATE() ');
        ELSEIF fetchTicketType = 3 THEN
            SET @sql_query = CONCAT(@sql_query, ' AND events.end_date < CURDATE() ');
        END IF;

        -- Handle transaction date filter
        IF transactionDate IS NOT NULL THEN
            SET @sql_query = CONCAT(@sql_query, ' AND DATE(users_transactions.transaction_datetime) = ? ');
        END IF;

        -- Grouping, ordering, and pagination
        SET @sql_query = CONCAT(@sql_query, ' GROUP BY users_bookings.booking_id ORDER BY events.start_date ASC LIMIT ? OFFSET ?');

        -- Prepare and execute the query
        PREPARE final_query FROM @sql_query;

        SET @userId = userId; 
        SET @fetchLimit = fetchLimit; 
        SET @fetchOffset = fetchOffset;

        IF transactionDate IS NOT NULL THEN
            SET @transactionDate = transactionDate;
            EXECUTE final_query USING @userId, @transactionDate, @fetchLimit, @fetchOffset;
        ELSE
            EXECUTE final_query USING @userId, @fetchLimit, @fetchOffset;
        END IF;

        -- Cleanup
        DEALLOCATE PREPARE final_query;

        END;`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE get_customer_booking_list`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_customer_booking_list(
            IN fetchTicketType INT,
            IN userId BIGINT,
            IN transactionDate DATE,
            IN fetchOffset INT,
            IN fetchLimit INT
        )
        NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

        BEGIN
        DECLARE sql_query TEXT;

        -- Base query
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
            SUM(bookings.total_quantity) AS totalQuantity,
            users_transactions.transaction_type AS transactionType,
            currency_id AS currencyId,
            users_transactions.amount AS amount,
            users_transactions.processing_fee AS processingFee,
            users_transactions.otherTaxes,
            users_transactions.total_amount AS totalAmount,
            users_transactions.transaction_datetime AS transactionDateTime 
        FROM users_bookings
        LEFT JOIN bookings ON users_bookings.booking_id = bookings.booking_id
        INNER JOIN events ON events.id = bookings.event_id 
        INNER JOIN users_transactions ON users_transactions.id = users_bookings.transaction_id 
        WHERE users_bookings.user_id = ? AND users_bookings.booking_status = 1 ';

        -- Handle Ticket Type: 2 for upcoming, 3 for past
        IF fetchTicketType = 2 THEN
            SET @sql_query = CONCAT(@sql_query, ' AND events.end_date >= CURDATE() ');
        ELSEIF fetchTicketType = 3 THEN
            SET @sql_query = CONCAT(@sql_query, ' AND events.end_date < CURDATE() ');
        END IF;

        -- Handle transaction date filter
        IF transactionDate IS NOT NULL THEN
            SET @sql_query = CONCAT(@sql_query, ' AND DATE(users_transactions.transaction_datetime) = ? ');
        END IF;

        -- Grouping, ordering, and pagination
        SET @sql_query = CONCAT(@sql_query, ' GROUP BY users_bookings.booking_id ORDER BY events.start_date ASC LIMIT ? OFFSET ?');

        -- Prepare and execute the query
        PREPARE final_query FROM @sql_query;

        SET @userId = userId; 
        SET @fetchLimit = fetchLimit; 
        SET @fetchOffset = fetchOffset;

        IF transactionDate IS NOT NULL THEN
            SET @transactionDate = transactionDate;
            EXECUTE final_query USING @userId, @transactionDate, @fetchLimit, @fetchOffset;
        ELSE
            EXECUTE final_query USING @userId, @fetchLimit, @fetchOffset;
        END IF;

        -- Cleanup
        DEALLOCATE PREPARE final_query;

        END;`)
    });
};
