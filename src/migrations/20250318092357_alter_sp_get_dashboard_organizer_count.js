/**
 * fetch count from last organizer newLastProcessedId ID
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_dashboard_organizer_count`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_dashboard_organizer_count(
                IN lastProcessedOrganizerId BIGINT
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                
                SELECT
                    DATE(created_at) AS createdDate,
                    COUNT('id') as totalCount, 
                    MAX(id) AS newLastProcessedId 
                FROM users 
                WHERE user_type = 2 AND is_deleted = 0 AND id > lastProcessedOrganizerId
                GROUP BY DATE(created_at)
                ORDER BY createdDate ASC;
            
            `);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE get_dashboard_organizer_count`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_dashboard_organizer_count(
            IN lastProcessedOrganizerId BIGINT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            
            SELECT COUNT('id') as totalCount, MAX(id) AS newLastProcessedId 
            FROM users 
            WHERE user_type = 2 AND is_deleted = 0 AND id > lastProcessedOrganizerId;
        
        `);
        })
};