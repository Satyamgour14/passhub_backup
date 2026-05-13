/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_notification_status`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_notification_status(IN userIdValue INT, IN userTypeValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER Select notification_enable FROM users WHERE id = userIdValue AND user_type = userTypeValue`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_notification_status`);
};
