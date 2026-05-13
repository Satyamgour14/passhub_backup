/**
 * change query of getPlatformMatrix stored procedure use GROUP BY matrix_type
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getPlatformMatrix`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE getPlatformMatrix()
                BEGIN
                    SELECT matrix_type, value 
                    FROM platform_matrix pm 
                    WHERE date = (
                        SELECT MAX(date) FROM platform_matrix pmsub 
                        WHERE pmsub.matrix_type=pm.matrix_type) 
                        GROUP BY matrix_type;
                END`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getPlatformMatrix`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE getPlatformMatrix()
            BEGIN
                SELECT 
                    SUM(CASE WHEN matrix_type = 'organization_count' THEN value ELSE 0 END) AS total_organization_count,
                    SUM(CASE WHEN matrix_type = 'customer_count' THEN value ELSE 0 END) AS total_customer_count,
                    SUM(CASE WHEN matrix_type = 'event_count' THEN value ELSE 0 END) AS total_event_count
                FROM platform_matrix
                WHERE date = (SELECT MAX(date) FROM platform_matrix);
            END`)
    });
};