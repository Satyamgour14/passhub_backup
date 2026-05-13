/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS create_social_user`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE create_social_user(IN socialEmailValue VARCHAR(100), IN socialKeyValue VARCHAR(100), IN socialTypeValue INT, IN userIdValue INT, OUT return_id INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
      DECLARE sql_query TEXT;
      
         SET @sql_query = CONCAT('INSERT INTO users_linked_accounts (
              social_email, social_key, social_type, user_id
          ) VALUES (?,?,?,?)');
          
      PREPARE dynamic_sql FROM @sql_query;
      SET @socialEmailValue = socialEmailValue;
      SET @socialKeyValue = socialKeyValue;
      SET @socialTypeValue = socialTypeValue;
      SET @userIdValue = userIdValue;
      
      EXECUTE dynamic_sql USING @socialEmailValue, @socialKeyValue, @socialTypeValue, @userIdValue;
                      
      SET return_id = LAST_INSERT_ID();
                      
      DEALLOCATE PREPARE dynamic_sql;
      END`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE create_social_user`);
};
