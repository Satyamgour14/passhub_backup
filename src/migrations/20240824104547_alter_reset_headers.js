/**
 * 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS reset_headers`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE reset_headers(
        IN whereDeviceId VARCHAR(100),
        IN appType INT
    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER       
        
        BEGIN
            DELETE FROM user_session WHERE app_type = appType AND device_id = whereDeviceId;
        END`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE reset_headers`).then(() => {
        return knex.raw(`CREATE PROCEDURE reset_headers(
        IN u_device_id VARCHAR(100), 
        IN u_device_token VARCHAR(200), 
        IN where_device_id VARCHAR(100), 
        IN where_device_token VARCHAR(200),
        IN where_user_type INT
      ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
      BEGIN 
        UPDATE users SET 
        device_id = u_device_id, 
        device_token = u_device_token 
        WHERE user_type = where_user_type AND (device_id = where_device_id OR device_token = where_device_token);
      END`);
    });
};
