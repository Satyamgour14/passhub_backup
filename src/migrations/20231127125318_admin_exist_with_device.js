/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.raw(`DROP PROCEDURE IF EXISTS admin_exist_with_device`)
  .then(() => {
    return knex.raw(`CREATE PROCEDURE admin_exist_with_device
    (IN adminId INT, IN deviceId VARCHAR(50)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT id FROM admin WHERE id = adminId AND device_id = deviceId`);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE admin_exist_with_device`);
};
