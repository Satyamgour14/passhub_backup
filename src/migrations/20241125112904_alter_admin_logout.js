/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS admin_logout`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE admin_logout(
        IN adminIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        update admin set device_token = null, device_id = null, device_type = null where id = adminIdValue;`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE admin_logout`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE admin_logout(IN adminIdValue INT, IN deviceIdValue VARCHAR(10), IN deviceTokenValue VARCHAR(10)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update admin set device_token = deviceTokenValue, device_id = deviceIdValue where id = adminIdValue`);
      });
};
