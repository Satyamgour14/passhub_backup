/**
 * Remove condition with fetchCount
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_organizer_transactions`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_organizer_transactions(
        IN organizerIdValue BIGINT, 
        IN limitValue INT, 
        IN offsetValue INT
    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
    BEGIN
    DECLARE sql_query TEXT;
    
    SET @sql_query = '
        SELECT
        users_transactions.id,
        users_transactions.transaction_type as transactionType,
        users_transactions.amount as totalAmount,
        users_transactions.transaction_datetime as transactionDatetime,
        currency_meta.currency_symbol as currencySymbol
        ';

    SET @sql_query = CONCAT(@sql_query, ' FROM events 
    LEFT JOIN bookings ON bookings.event_id = events.id
    LEFT JOIN users_bookings ON users_bookings.booking_id = bookings.booking_id AND users_bookings.booking_status = 1 
    LEFT JOIN currency_meta ON currency_meta.id = events.currency_id 
    LEFT JOIN users_transactions ON users_transactions.id = users_bookings.transaction_id
    WHERE organizer_id = ', organizerIdValue, ' AND is_deleted = 0 AND bookings.event_id IS NOT NULL');


    SET @sql_query = CONCAT(@sql_query, " GROUP BY users_transactions.id ORDER BY users_transactions.transaction_datetime DESC 
        LIMIT ", limitValue, " OFFSET ", offsetValue);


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
    return knex.raw(`DROP PROCEDURE get_organizer_transactions`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_organizer_transactions(
            IN organizerIdValue BIGINT, 
            IN limitValue INT, 
            IN offsetValue INT, 
            IN fetchCount INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        DECLARE sql_query TEXT;
        
        IF fetchCount = 1 THEN
            SET @sql_query = ' SELECT COUNT(DISTINCT users_bookings.transaction_id) AS transactionCount ';
        ELSE
            SET @sql_query = '
                SELECT
                users_transactions.id,
                users_transactions.transaction_type as transactionType,
                users_transactions.amount as totalAmount,
                users_transactions.transaction_datetime as transactionDatetime,
                currency_meta.currency_symbol as currencySymbol
                ';
        END IF;

        SET @sql_query = CONCAT(@sql_query, ' FROM events 
        LEFT JOIN bookings ON bookings.event_id = events.id
        LEFT JOIN users_bookings ON users_bookings.booking_id = bookings.booking_id AND users_bookings.booking_status = 1 
        LEFT JOIN currency_meta ON currency_meta.id = events.currency_id ');

        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query, "

                LEFT JOIN users_transactions ON users_transactions.id = users_bookings.transaction_id
            ");
        END IF;

        SET @sql_query = CONCAT(@sql_query, '
            WHERE organizer_id = ', organizerIdValue, ' AND is_deleted = 0 AND bookings.event_id IS NOT NULL
        ');
        
        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query, " GROUP BY users_transactions.id ORDER BY users_transactions.transaction_datetime DESC");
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