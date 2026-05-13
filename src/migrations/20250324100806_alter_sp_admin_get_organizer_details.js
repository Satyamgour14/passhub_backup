/**
 * date column stores different dates for different matrixType values
 * Rename bir_amount -> birr_amount and event_count -> events_count
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS admin_get_organizer_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE admin_get_organizer_details(
                    IN organizerIdValue BIGINT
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
                        om1.organizationId,
                        SUM(CASE WHEN om1.matrixType = 'usd_amount' THEN om1.value ELSE 0 END) AS usdAmount,
                        SUM(CASE WHEN om1.matrixType = 'birr_amount' THEN om1.value ELSE 0 END) AS etbAmount,
                        SUM(CASE WHEN om1.matrixType = 'favorite_count' THEN om1.value ELSE 0 END) AS favouriteCount,
                        SUM(CASE WHEN om1.matrixType = 'events_count' THEN om1.value ELSE 0 END) AS eventCount
                    FROM organization_matrix om1
                    INNER JOIN (
                        -- Get the latest date for each organizationId and matrixType
                        SELECT om2.organizationId, om2.matrixType, MAX(om2.date) AS latest_date
                        FROM organization_matrix om2
                        INNER JOIN organization org ON org.id = om2.organizationId
                        WHERE org.organizer_id = organizerIdValue 
                        GROUP BY om2.organizationId, om2.matrixType
                    ) AS latest_dates
                    ON om1.organizationId = latest_dates.organizationId 
                    AND om1.matrixType = latest_dates.matrixType
                    AND om1.date = latest_dates.latest_date
                    GROUP BY om1.organizationId
                ) AS om ON om.organizationId = u.organization_id
                WHERE u.id = organizerIdValue
                GROUP BY u.id;
            `);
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