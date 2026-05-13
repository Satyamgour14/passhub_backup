/**
 * notificationReadStatus column move in users table from users_segments
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetchNotificationReadStatus`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetchNotificationReadStatus(
                IN userIdValue BIGINT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            
            SELECT notificationReadStatus 
            FROM users 
            WHERE id = userIdValue`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetchNotificationReadStatus`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetchNotificationReadStatus(
            IN userIdValue BIGINT,
            IN segmentValue VARCHAR(50)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        
        SELECT notificationReadStatus 
        FROM users_segments 
        WHERE userId = userIdValue 
            AND segment = segmentValue`);
    });
};

