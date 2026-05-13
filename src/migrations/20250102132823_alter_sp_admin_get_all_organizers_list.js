/**
 * remove condition with fetchCount
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS admin_get_all_organizers_list`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE admin_get_all_organizers_list(
                IN searchValue VARCHAR(100), 
                IN limitValue INT, 
                IN offsetValue INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN
            DECLARE sql_query TEXT;

                SET @sql_query = '
                    SELECT
                        users.id,
                        CONCAT(users.first_name, " ", users.last_name) AS name,
                        users.email,
                        users.address,
                        CONCAT(users.phone_dial_code, " ", users.phone_number) AS contact,
                        organization.organization_name as organizationName,
                        (SELECT COUNT(events.id) FROM events WHERE organization_id = users.organization_id) AS eventCount,
                        SUM(CASE 
                            WHEN transaction_data.currency_code = "USD" 
                            THEN transaction_data.amount 
                            ELSE 0 
                        END) AS usdAmount,
                    SUM(CASE 
                            WHEN transaction_data.currency_code = "ETB" 
                            THEN transaction_data.amount 
                            ELSE 0 
                        END) AS etbAmount,
                    SUM(CASE 
                            WHEN transaction_data.currency_code NOT IN ("USD", "ETB") 
                            THEN transaction_data.amount 
                            ELSE 0 
                        END) AS otherCurrencyAmount,   
                        users.status,
                        users.user_image_relative_path as image

                FROM users
                LEFT JOIN organization ON organization.id = users.organization_id
                INNER JOIN organizer_staff_members osm ON osm.member_user_id = users.id AND osm.member_user_id = osm.created_by';


            SET @sql_query = CONCAT(@sql_query, " 
                LEFT JOIN (
                    SELECT 
                        events.organization_id,
                        users_transactions.id AS transaction_id,
                        users_transactions.amount,
                        currency_meta.currency_code
                    FROM
                        events
                    JOIN bookings on bookings.event_id = events.id
                    JOIN users_bookings ON bookings.booking_id = users_bookings.booking_id AND users_bookings.booking_status = 1
                    JOIN users_transactions ON users_bookings.transaction_id = users_transactions.id
                    JOIN currency_meta ON events.currency_id = currency_meta.id
                    GROUP BY 
                        users_transactions.id
                ) AS transaction_data ON transaction_data.organization_id = users.organization_id ");

            SET @sql_query = CONCAT(@sql_query, ' WHERE users.user_type = 2 AND users.is_deleted = 0 ');

            IF searchValue IS NOT NULL AND searchValue != '' THEN
                SET @sql_query = CONCAT(@sql_query, ' AND (
                    CONCAT(users.first_name, " ", users.last_name) LIKE ?
                    OR users.email LIKE ? OR organization.organization_name LIKE ?
                ) ');
            END IF;
           
            SET @sql_query = CONCAT(@sql_query, " GROUP BY users.id ORDER BY users.id DESC  LIMIT ", limitValue, " OFFSET ", offsetValue);
            

            PREPARE final_query FROM @sql_query;

            IF searchValue IS NOT NULL AND searchValue != '' THEN
                SET @searchValue = CONCAT('%', searchValue, '%');
                EXECUTE final_query USING @searchValue, @searchValue, @searchValue;
            ELSE
                EXECUTE final_query;
            END IF;

            DEALLOCATE PREPARE final_query;
        END`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE admin_get_all_organizers_list`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE admin_get_all_organizers_list(
            IN searchValue VARCHAR(100), 
            IN limitValue INT, 
            IN offsetValue INT, 
            IN fetchCount INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        DECLARE sql_query TEXT;

        IF fetchCount = 1 THEN
            SET @sql_query = 'SELECT COUNT(users.id) AS organizerCount ';
        ELSE
            SET @sql_query = '
                SELECT
                    users.id,
                    CONCAT(users.first_name, " ", users.last_name) AS name,
                    users.email,
                    users.address,
                    CONCAT(users.phone_dial_code, " ", users.phone_number) AS contact,
                    organization.organization_name as organizationName,
                    (SELECT COUNT(events.id) FROM events WHERE organization_id = users.organization_id) AS eventCount,
                    SUM(CASE 
                        WHEN transaction_data.currency_code = "USD" 
                        THEN transaction_data.amount 
                        ELSE 0 
                    END) AS usdAmount,
                SUM(CASE 
                        WHEN transaction_data.currency_code = "ETB" 
                        THEN transaction_data.amount 
                        ELSE 0 
                    END) AS etbAmount,
                SUM(CASE 
                        WHEN transaction_data.currency_code NOT IN ("USD", "ETB") 
                        THEN transaction_data.amount 
                        ELSE 0 
                    END) AS otherCurrencyAmount,   
                    users.status,
                    users.user_image_relative_path as image
            ';
        END IF;

        SET @sql_query = CONCAT(@sql_query, ' FROM users
            LEFT JOIN organization ON organization.id = users.organization_id
            INNER JOIN organizer_staff_members osm ON osm.member_user_id = users.id AND osm.member_user_id = osm.created_by');

        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query, " 
                LEFT JOIN (
                    SELECT 
                        events.organization_id,
                        users_transactions.id AS transaction_id,
                        users_transactions.amount,
                        currency_meta.currency_code
                    FROM
                        events
                    JOIN bookings on bookings.event_id = events.id
                    JOIN users_bookings ON bookings.booking_id = users_bookings.booking_id AND users_bookings.booking_status = 1
                    JOIN users_transactions ON users_bookings.transaction_id = users_transactions.id
                    JOIN currency_meta ON events.currency_id = currency_meta.id
                    GROUP BY 
                        users_transactions.id
                ) AS transaction_data ON transaction_data.organization_id = users.organization_id
                
                ");
        END IF;

        SET @sql_query = CONCAT(@sql_query, ' WHERE users.user_type = 2 AND users.is_deleted = 0 ');

        IF searchValue IS NOT NULL AND searchValue != '' THEN
            SET @sql_query = CONCAT(@sql_query, ' AND (
                CONCAT(users.first_name, " ", users.last_name) LIKE ?
                OR users.email LIKE ? OR organization.organization_name LIKE ?
            ) ');
        END IF;

        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query, " GROUP BY users.id ORDER BY users.id DESC");
            SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', offsetValue);
        END IF;

        PREPARE final_query FROM @sql_query;

        IF searchValue IS NOT NULL AND searchValue != '' THEN
            SET @searchValue = CONCAT('%', searchValue, '%');
            EXECUTE final_query USING @searchValue, @searchValue, @searchValue;
        ELSE
            EXECUTE final_query;
        END IF;

        DEALLOCATE PREPARE final_query;
    END`);
    })
};