/**
 * correct calculation of total amounts to return with details
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_organizer_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE admin_get_organizer_details(
                IN organizerIdValue INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT
                users.id,
                CONCAT(users.first_name, " ", users.last_name) AS name,
                users.email,
                users.address,
                CONCAT(users.phone_dial_code, " ", users.phone_number) AS contact,
                organization.organization_name AS organizationName,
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
                (SELECT COUNT(DISTINCT user_id) 
                FROM users_favourites 
                WHERE object_id = organizerIdValue AND object_type = 2) AS favouriteCount,
                users.user_image_relative_path AS image
            FROM
                users
            LEFT JOIN organization ON organization.id = users.organization_id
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
            WHERE
                users.id = organizerIdValue
            GROUP BY users.id;`
            );
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE admin_get_organizer_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_organizer_details(
                IN organizerIdValue INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT
            users.id,
            CONCAT(users.first_name, " ", users.last_name ) AS name,
            users.email,
            users.address,
            CONCAT(users.phone_dial_code, " ", users.phone_number ) AS contact,
            organization.organization_name as organizationName,
            SUM(CASE WHEN currency_meta.currency_code = "USD"
                                 THEN COALESCE(users_transactions.total_amount, 0) ELSE 0 END) usdAmount,
            SUM(CASE WHEN currency_meta.currency_code = "ETB"
                                 THEN COALESCE(users_transactions.total_amount, 0) ELSE 0 END) etbAmount,
            SUM(CASE WHEN currency_meta.currency_code != "ETB" && currency_meta.currency_code != "USD"
                                 THEN COALESCE(users_transactions.total_amount, 0) ELSE 0 END) otherCurrencyAmount,                     
            (SELECT COUNT(DISTINCT user_id) FROM users_favourites WHERE object_id = organizerIdValue AND object_type = 2) AS favouriteCount,
            users.user_image_relative_path AS image
            
        FROM
            users
        LEFT JOIN organization ON organization.id = users.organization_id
        LEFT JOIN events ON events.organization_id = users.organization_id
        LEFT JOIN bookings ON bookings.event_id = events.id
        LEFT JOIN users_bookings ON users_bookings.booking_id = bookings.booking_id AND users_bookings.booking_status = 1
        LEFT JOIN users_transactions ON users_bookings.transaction_id = users_transactions.id
        LEFT JOIN currency_meta ON currency_meta.id = events.currency_id
        WHERE
            users.id = organizerIdValue
        GROUP BY users.id`);
        })
};