/**
 * modified the select query
 * -select single column instead of select *
 * -remove condition to match user_type & limit
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS is_email_exist_where_not_user_id`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE is_email_exist_where_not_user_id(
        IN whereUserEmail VARCHAR(200),
        IN whereNotUserId INT(10)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN 
            SELECT id FROM users WHERE email = whereUserEmail AND id != whereNotUserId; 
        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE is_email_exist_where_not_user_id`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE is_email_exist_where_not_user_id(
          IN whereUserType INT(10), 
          IN whereUserEmail VARCHAR(200),
          IN whereNotUserId INT(10)
          ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
          BEGIN 
              SELECT * FROM users WHERE user_type = whereUserType AND email = whereUserEmail AND id != whereNotUserId LIMIT 1; 
          END`)
      });
};
