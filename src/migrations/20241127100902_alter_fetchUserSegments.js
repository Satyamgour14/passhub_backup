/**
 * rename procedure and migration file also create alias for segmentTemplate field
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetchUserSegmentTemplate`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetchUserSegments(
                IN userIdValue BIGINT,
                IN appTypeValue TINYINT(1)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            
            SELECT segmentTemplate AS segment, notificationReadStatus FROM users_segments WHERE userId = userIdValue AND appType = appTypeValue`
        );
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
            `CREATE PROCEDURE fetchUserSegmentTemplate(
                IN userIdValue BIGINT,
                IN appTypeValue TINYINT(1)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            
            SELECT segmentTemplate, notificationReadStatus FROM users_segments WHERE userId = userIdValue AND appType = appTypeValue`
        );
    })
};

