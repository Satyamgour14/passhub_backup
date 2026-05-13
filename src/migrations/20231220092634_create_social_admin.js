/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS create_social_admin`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE create_social_admin(IN adminIdValue INT, IN createdOnValue DATETIME, IN socialEmailValue VARCHAR(100), IN socialKeyValue VARCHAR(100), IN socialTypeValue INT, OUT return_id INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
      INSERT INTO admin_user_linked_accounts (
          admin_id, created_on, social_email, social_key, social_type
      ) VALUES (
          adminIdValue, createdOnValue, socialEmailValue, socialKeyValue, socialTypeValue
      );
      
      SET return_id = LAST_INSERT_ID();
  END`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE create_social_admin`)
};
