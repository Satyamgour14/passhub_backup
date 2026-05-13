/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.raw(`DROP PROCEDURE IF EXISTS update_headers`)
  .then(() => {
    return knex.raw(`CREATE PROCEDURE update_headers(
      IN u_device_id VARCHAR(100), 
      IN u_device_token VARCHAR(200), 
      IN u_device_type TINYINT(1), 
      IN where_user_id VARCHAR(200)
    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
    BEGIN 
      UPDATE users 
      SET device_id = u_device_id, device_token = u_device_token, device_type = u_device_type 
      WHERE id = where_user_id; 
    END`)
  })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.raw(`DROP PROCEDURE update_headers`);
};
