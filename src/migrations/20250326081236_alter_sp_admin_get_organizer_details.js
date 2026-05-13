/**
 * update alias name and use COALESCE for null value
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS admin_get_organizer_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE admin_get_organizer_details(
                IN organizerIdValue BIGINT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
            BEGIN
                SELECT
                    u.id,
                    CONCAT(u.first_name, ' ', u.last_name) AS name,
                    u.email,
                    u.address,
                    CONCAT(u.phone_dial_code, ' ', u.phone_number) AS contact,
                    o.organization_name AS organizationName,
                    COALESCE(om.usdAmount, 0) AS usdAmount,
                    COALESCE(om.etbAmount, 0) AS etbAmount,
                    u.user_image_relative_path AS image,
                    COALESCE(om.favouriteCount, 0) AS favouriteCount,
                    COALESCE(om.eventCount, 0) AS eventCount
                FROM users u
                LEFT JOIN organization o ON o.id = u.organization_id
                LEFT JOIN (
                    SELECT
                        metrics.organizationId,
                        SUM(CASE WHEN metrics.matrixType = 'usd_amount' THEN metrics.value ELSE 0 END) AS usdAmount,
                        SUM(CASE WHEN metrics.matrixType = 'birr_amount' THEN metrics.value ELSE 0 END) AS etbAmount,
                        SUM(CASE WHEN metrics.matrixType = 'favorite_count' THEN metrics.value ELSE 0 END) AS favouriteCount,
                        SUM(CASE WHEN metrics.matrixType = 'events_count' THEN metrics.value ELSE 0 END) AS eventCount
                    FROM organization_matrix metrics
                    INNER JOIN (
                        -- Get the latest date for each organizationId and matrixType
                        SELECT organizationId, matrixType, MAX(date) AS latest_date
                        FROM organization_matrix
                        INNER JOIN organization org ON org.id = organization_matrix.organizationId
                        WHERE org.organizer_id = organizerIdValue
                        GROUP BY organizationId, matrixType
                    ) AS latest ON metrics.organizationId = latest.organizationId
                        AND metrics.matrixType = latest.matrixType
                        AND metrics.date = latest.latest_date
                    GROUP BY metrics.organizationId
                ) om ON om.organizationId = u.organization_id
                WHERE u.id = organizerIdValue;
            END;`);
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