/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_event_view_count`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE update_event_view_count(IN eventId INT, IN eventViewCount INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update events set view_count = eventViewCount where id = eventId`)
    })
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function(knex) {
      return knex.raw(`DROP PROCEDURE update_event_view_count`)
  };
  