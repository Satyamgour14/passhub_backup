/**
 * fetch aggregated data from organization matrix table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS admin_get_organizer_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE admin_get_organizer_details(
                    IN organizerIdValue INT
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                SELECT
                    u.id,
                    CONCAT(u.first_name, ' ', u.last_name) AS name,
                    u.email,
                    u.address,
                    CONCAT(u.phone_dial_code, ' ', u.phone_number) AS contact,
                    o.organization_name AS organizationName,
                    om.usdAmount,
                    om.etbAmount,
                    u.user_image_relative_path AS image,
                    om.favouriteCount,
                    om.eventCount
                FROM users u
                LEFT JOIN organization o ON o.id = u.organization_id
                LEFT JOIN (
                    SELECT 
                        organizationId,
                        SUM(CASE WHEN matrixType = 'usd_amount' THEN value ELSE 0 END) AS usdAmount,
                        SUM(CASE WHEN matrixType = 'bir_amount' THEN value ELSE 0 END) AS etbAmount,
                        SUM(CASE WHEN matrixType = 'favorite_count' THEN value ELSE 0 END) AS favouriteCount,
                        SUM(CASE WHEN matrixType = 'event_count' THEN value ELSE 0 END) AS eventCount
                    FROM organization_matrix
                    WHERE date = (
                        SELECT MAX(date)
                        FROM organization_matrix om2
                        WHERE om2.organizationId = organization_matrix.organizationId
                    )
                    GROUP BY organizationId
                ) AS om ON om.organizationId = u.organization_id
                WHERE u.id = organizerIdValue
                GROUP BY u.id;`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE admin_get_organizer_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE admin_get_organizer_details(
IN organizerIdValue INT
) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 

SELECT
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
    users.user_image_relative_path AS image,
    (SELECT COUNT(DISTINCT user_id) 
    FROM users_favourites 
    WHERE object_id = organizerIdValue AND object_type = 2) AS favouriteCount,
    -- events count
    (SELECT COUNT(events.id) FROM events WHERE organization_id = users.organization_id) AS eventCount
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
GROUP BY users.id;`);
        })
};