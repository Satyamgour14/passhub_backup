/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.raw(`DROP PROCEDURE IF EXISTS signup_customer`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE signup_customer(
        IN createdAtValue DATETIME, 
        IN deviceIdValue VARCHAR(255), 
        IN deviceTokenValue VARCHAR(255), 
        IN deviceTypeValue TINYINT(1), 
        IN emailValue VARCHAR(100), 
        IN firstNameValue VARCHAR(50), 
        IN lastNameValue VARCHAR(50), 
        IN passwordValue VARCHAR(200), 
        IN signupTypeValue TINYINT(1), 
        IN userImageValue VARCHAR(550), 
        IN userTypeValue TINYINT(1), 
        IN organizationIdValue INT,
        IN isDefaultUserValue TINYINT(1),
        OUT return_id INT) 
        NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
      
        INSERT INTO users (
            created_at, 
            device_id, 
            device_token, 
            device_type, 
            email, 
            first_name, 
            last_name, 
            password, 
            signup_type, 
            user_image_relative_path, 
            user_type,
            organization_id,
            is_default_user
        ) VALUES (
            createdAtValue,
            deviceIdValue,
            deviceTokenValue,
            deviceTypeValue,
            emailValue,
            firstNameValue,
            lastNameValue,
            passwordValue,
            signupTypeValue,
            userImageValue,
            userTypeValue,
            organizationIdValue,
            isDefaultUserValue
        );
      
      SET return_id = LAST_INSERT_ID();
      END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.raw(`DROP PROCEDURE signup_customer`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE signup_customer(
          IN createdAtValue DATETIME, 
          IN deviceIdValue VARCHAR(255), 
          IN deviceTokenValue VARCHAR(255), 
          IN deviceTypeValue TINYINT(1), 
          IN emailValue VARCHAR(100), 
          IN firstNameValue VARCHAR(50), 
          IN lastNameValue VARCHAR(50), 
          IN passwordValue VARCHAR(200), 
          IN signupTypeValue TINYINT(1), 
          IN userImageValue VARCHAR(550), 
          IN userTypeValue TINYINT(1), 
          OUT return_id INT) 
          NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
          BEGIN
            DECLARE sql_query TEXT;
        
          SET @sql_query = CONCAT('INSERT INTO users (created_at, device_id, device_token, device_type, email, first_name, last_name, password, signup_type, user_image_relative_path, user_type) VALUES (',QUOTE(createdAtValue), ', ',QUOTE(deviceIdValue), ', ',QUOTE(deviceTokenValue), ', ',QUOTE(deviceTypeValue), ', ',QUOTE(emailValue), ', ',QUOTE(firstNameValue), ', ',QUOTE(lastNameValue), ', ',QUOTE(passwordValue), ', ',QUOTE(signupTypeValue), ', ',QUOTE(userImageValue), ', ',QUOTE(userTypeValue), ')');
                        
        PREPARE dynamic_sql FROM @sql_query;
        EXECUTE dynamic_sql;
                        
        SET return_id = LAST_INSERT_ID();
                        
        DEALLOCATE PREPARE dynamic_sql;
        END`)
    });
};
