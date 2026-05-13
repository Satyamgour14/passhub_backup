/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS reset_admin_headers`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE reset_admin_headers(
        IN deviceTokenValue VARCHAR(200), 
        IN deviceIdValue VARCHAR(100), 
        IN deviceTypeValue INT, 
        IN adminIdValue INT
      ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 

      update admin 
      set device_token = deviceTokenValue, device_id = deviceIdValue, device_type = deviceTypeValue 
      where id = adminIdValue`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE reset_admin_headers`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE reset_admin_headers(IN deviceTokenValue VARCHAR(20), IN deviceIdValue VARCHAR(10), IN deviceTypeValue INT, IN adminIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update admin set device_token = deviceTokenValue, device_id = deviceIdValue, device_type = deviceTypeValue where id = adminIdValue`);
    });
};
