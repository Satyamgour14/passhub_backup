/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.raw(`DROP PROCEDURE IF EXISTS user_exist_with_device`)
  .then(() => {
    return knex.raw(`CREATE PROCEDURE user_exist_with_device(IN userId INT, IN deviceId VARCHAR(50)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT id FROM users WHERE id = userId AND device_id = deviceId`)
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE user_exist_with_device`);
};
