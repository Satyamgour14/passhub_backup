/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetchUserSegmentTemplate`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetchUserSegmentTemplate(
                IN userIdValue BIGINT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            
            SELECT segmentTemplate, notificationReadStatus FROM users_segments WHERE userId = userIdValue`
        );
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetchUserSegmentTemplate`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetchUserSegmentTemplate(
                IN userIdValue BIGINT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            
            SELECT segmentTemplate FROM users_segments WHERE userId = userIdValue`
        );
    })
};

