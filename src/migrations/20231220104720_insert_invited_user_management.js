/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS insert_invited_user_management`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE insert_invited_user_management(IN createByValue INT, IN emailValue VARCHAR(100), IN nameValue VARCHAR(100), IN roleValue INT, IN uniqueIdValue VARCHAR(100), OUT return_id INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
      DECLARE sql_query TEXT;
      
         SET @sql_query = CONCAT('INSERT INTO admin_user_management (
              created_by, email, name, role, unique_record_id
          ) VALUES (?,?,?,?,?)');
          
      PREPARE dynamic_sql FROM @sql_query;

      SET @createByValue = createByValue;
      SET @emailValue = emailValue;
      SET @nameValue = nameValue;
      SET @roleValue = roleValue;
      SET @uniqueIdValue = uniqueIdValue;

      EXECUTE dynamic_sql USING @createByValue, @emailValue, @nameValue, @roleValue, @uniqueIdValue;
                      
      SET return_id = LAST_INSERT_ID();
                      
      DEALLOCATE PREPARE dynamic_sql;
      END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE insert_invited_user_management`)
};
