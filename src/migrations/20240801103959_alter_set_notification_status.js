/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_notification_status`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE set_notification_status(
                IN userIdValue INT,
                IN notificationStatusValue INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
             
            UPDATE users 
            SET notification_enable = notificationStatusValue 
            WHERE id = userIdValue`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE set_notification_status`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE set_notification_status(IN userIdValue INT, IN userTypeValue INT, IN notificationStatusValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER UPDATE users SET notification_enable = notificationStatusValue WHERE id = userIdValue AND user_type = userTypeValue`);
    });
};
