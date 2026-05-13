/**
 * fetch count from last events newLastProcessedId ID
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_dashboard_event_count`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_dashboard_event_count(
                IN lastProcessedEventId INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            
            SELECT
                DATE(created_on) AS createdDate,
                COUNT('id') as totalCount, 
                MAX(id) AS newLastProcessedId 
            FROM events 
            WHERE is_deleted = 0 AND status = 1 AND id > lastProcessedEventId
            GROUP BY DATE(created_on)
            ORDER BY createdDate ASC; `);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE get_dashboard_event_count`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_dashboard_event_count(
            IN lastProcessedEventId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        
        SELECT COUNT('id') as totalCount, MAX(id) AS newLastProcessedId 
        FROM events 
        WHERE is_deleted = 0 AND status = 1 AND id > lastProcessedEventId;`);
    });
};
