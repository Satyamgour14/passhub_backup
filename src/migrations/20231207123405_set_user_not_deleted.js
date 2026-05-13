/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_user_not_deleted`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE set_user_not_deleted(IN userID INT(11)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER UPDATE users SET is_deleted = 0 WHERE id = userID;`);
    });
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function(knex) {
      return knex.raw(`DROP PROCEDURE set_user_not_deleted`)
  };
  