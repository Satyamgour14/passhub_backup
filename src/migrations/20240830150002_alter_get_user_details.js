/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_user_details`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE get_user_details(IN organizerIdValue INT)
      select id, first_name, user_type, email, user_image_relative_path, created_at, latitude, longitude from users where id = organizerIdValue limit 1;`)
    })
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function(knex) {
      return knex.raw(`DROP PROCEDURE get_user_details`)
      .then(() => {
        return knex.raw(`CREATE PROCEDURE get_user_details(IN organizerIdValue INT)
        select id, first_name, user_type, email, device_id, user_image_relative_path, created_at, latitude, longitude from users where id = organizerIdValue limit 1;`)
      })
  };
  