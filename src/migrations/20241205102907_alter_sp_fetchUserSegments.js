/**
 * notificationReadStatus column move in users table from users_segments
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetchUserSegments`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetchUserSegments(
                IN userIdValue BIGINT,
                IN appTypeValue TINYINT(1)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            
            SELECT segment
            FROM users_segments
            WHERE userId = userIdValue 
            AND appType = appTypeValue
        `);
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetchUserSegments`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetchUserSegments(
                IN userIdValue BIGINT,
                IN appTypeValue TINYINT(1)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            
            SELECT segment, notificationReadStatus FROM users_segments WHERE userId = userIdValue AND appType = appTypeValue`
        );
    })
};

