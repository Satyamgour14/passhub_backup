/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS is_email_exist`)
    .then(() => {
      return knex.raw(`CREATE 
      PROCEDURE is_email_exist(
        IN u_email VARCHAR(200)
    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
    BEGIN 
        SELECT * 
        FROM users 
        WHERE email = u_email; 

        END`)
    });
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function(knex) {
      return knex.raw(`DROP PROCEDURE is_email_exist`)
      .then(() => {
        return knex.raw(`CREATE 
        PROCEDURE is_email_exist(IN u_user_type INT(10), IN u_email VARCHAR(200)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN SELECT * FROM users WHERE user_type = u_user_type AND email = u_email LIMIT 1; END`)
      });
  };
  