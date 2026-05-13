/**
 * due to changes in user_bookings table's structure need to join with bookings table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_customer_favourites`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_customer_favourites(
                IN customerIdValue BIGINT, 
                IN limitValue INT, 
                IN offsetValue INT, 
                IN fetchCount INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN
            DECLARE sql_query TEXT;
            IF fetchCount = 1 THEN
                SET @sql_query = 'SELECT COUNT(users_favourites.id) AS favouriteOrganizerCount ';
            ELSE
            
            SET @sql_query = '
                SELECT
                    users_favourites.id,
                    CONCAT(users.first_name, " ", users.last_name) AS name,
                    users.email,
                    users.address,
                    CONCAT(users.phone_dial_code, " ", users.phone_number) AS contact,
                    organization.organization_name as organizationName,
                    (SELECT COUNT(events.id) FROM events WHERE organization_id = users.organization_id) AS eventCount,
                    SUM(CASE WHEN currency_meta.currency_code = "USD"
                                 THEN COALESCE(users_transactions.total_amount, 0) ELSE 0 END) usdAmount,
                    SUM(CASE WHEN currency_meta.currency_code = "ETB"
                                 THEN COALESCE(users_transactions.total_amount, 0) ELSE 0 END) etbAmount,
                    SUM(CASE WHEN currency_meta.currency_code != "ETB" && currency_meta.currency_code != "USD"
                                 THEN COALESCE(users_transactions.total_amount, 0) ELSE 0 END) otherCurrencyAmount, 
                    users.user_image_relative_path as image
                    ';
            END IF;
            
            SET @sql_query = CONCAT(@sql_query, ' FROM users_favourites 
                LEFT JOIN users ON users.id = users_favourites.object_id ');
            
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, " 
                LEFT JOIN organization ON organization.id = users.organization_id
                LEFT JOIN events ON events.organization_id = users.organization_id
                LEFT JOIN bookings ON bookings.event_id = events.id
                LEFT JOIN users_bookings ON users_bookings.booking_id = bookings.booking_id AND users_bookings.booking_status = 1
                LEFT JOIN users_transactions ON users_bookings.transaction_id = users_transactions.id
                LEFT JOIN currency_meta ON currency_meta.id = events.currency_id ");
            END IF;
            
          SET @sql_query = CONCAT(@sql_query, ' WHERE users_favourites.object_type = 2 
                AND users_favourites.user_id = ', customerIdValue, ' 
                AND users.status = 1 
                AND users.is_deleted = 0 ');
            
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, " GROUP BY users.id ORDER BY users_favourites.id DESC");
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
    return knex.raw(`DROP PROCEDURE get_customer_favourites`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_customer_favourites(IN customerIdValue INT, IN limitValue INT, IN offsetValue INT, IN fetchCount INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
            DECLARE sql_query TEXT;
            IF fetchCount = 1 THEN
                
                        SET @sql_query = 'SELECT COUNT(users_favourites.id) AS favouriteOrganizerCount ';
            ELSE
            
            SET @sql_query = '
                SELECT
                    users_favourites.id,
                    CONCAT(users.first_name, " ", users.last_name) AS name,
                    users.email,
                    users.address,
                    CONCAT(users.phone_dial_code, " ", users.phone_number) AS contact,
                    organization.organization_name as organizationName,
                    (SELECT COUNT(events.id) FROM events WHERE organization_id = users.organization_id) AS eventCount,
                    SUM(CASE WHEN currency_meta.currency_code = "USD"
                                 THEN COALESCE(users_transactions.total_amount, 0) ELSE 0 END) usdAmount,
                    SUM(CASE WHEN currency_meta.currency_code = "ETB"
                                 THEN COALESCE(users_transactions.total_amount, 0) ELSE 0 END) etbAmount,
                    SUM(CASE WHEN currency_meta.currency_code != "ETB" && currency_meta.currency_code != "USD"
                                 THEN COALESCE(users_transactions.total_amount, 0) ELSE 0 END) otherCurrencyAmount, 
                    users.user_image_relative_path as image
                    ';
            END IF;
            
            SET @sql_query = CONCAT(@sql_query, ' FROM users_favourites 
                                    LEFT JOIN users ON users.id = users_favourites.object_id ');
            
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, " 
                LEFT JOIN organization ON organization.id = users.organization_id
                LEFT JOIN events ON events.organization_id = users.organization_id
                LEFT JOIN users_bookings ON users_bookings.event_id = events.id AND users_bookings.booking_status = 1
                LEFT JOIN users_transactions ON users_bookings.transaction_id = users_transactions.id
                LEFT JOIN currency_meta ON currency_meta.id = events.currency_id ");
            END IF;
            
          SET @sql_query = CONCAT(@sql_query, ' WHERE users_favourites.object_type = 2 AND users_favourites.user_id = ', customerIdValue, ' AND users.status = 1 AND users.is_deleted = 0 ');
            
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, " GROUP BY users.id ORDER BY users_favourites.id DESC");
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