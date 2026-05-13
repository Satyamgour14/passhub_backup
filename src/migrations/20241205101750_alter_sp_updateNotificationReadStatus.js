/**
 * notificationReadStatus column move in users table from users_segments
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS updateNotificationReadStatus`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE updateNotificationReadStatus(
                    IN notificationJsonData JSON,
                    IN userIdValue BIGINT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN
                UPDATE users
                SET notificationReadStatus = notificationJsonData
                WHERE id = userIdValue;
            
            END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE updateNotificationReadStatus`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE updateNotificationReadStatus(
                IN notificationJsonData JSON,
                IN userIdValue BIGINT,
                IN segmentValue VARCHAR(50)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            UPDATE users_segments
            SET notificationReadStatus = notificationJsonData
            WHERE userId = userIdValue AND segment = segmentValue;
        
        END`);
    });
};
