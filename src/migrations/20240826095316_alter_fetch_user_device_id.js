/**
 * user_id fetch from user_session table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_user_device_id`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_user_device_id(
                IN deviceId VARCHAR(200),
                IN appType INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            
            SELECT user_id FROM user_session WHERE device_id = deviceId AND app_type = appType;`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_user_device_id`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_user_device_id(IN userIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select device_id from users where id = userIdValue limit 1`);
    });
};
