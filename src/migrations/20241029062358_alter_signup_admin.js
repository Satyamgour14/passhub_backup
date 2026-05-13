/**
 * increase the input limit of deviceIdValue and deviceTokenValue;
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS signup_admin`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE signup_admin(IN adminTypeValue INT, IN deviceIdValue VARCHAR(255), IN deviceTokenValue VARCHAR(255), IN deviceTypeValue INT, IN emailValue VARCHAR(100), IN fullnameValue VARCHAR(100), IN passwordValue VARCHAR(100), IN profileImageValue VARCHAR(550), OUT return_id INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN

      INSERT INTO admin (admin_type, device_id, device_token, device_type, email, fullname, password, profile_img_relative_path) 
      VALUES (adminTypeValue, deviceIdValue, deviceTokenValue, deviceTypeValue, emailValue, fullnameValue, passwordValue, profileImageValue);
  
      SET return_id = LAST_INSERT_ID();
  END`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE signup_admin`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE signup_admin(IN adminTypeValue INT, IN deviceIdValue VARCHAR(10), IN deviceTokenValue VARCHAR(50), IN deviceTypeValue INT, IN emailValue VARCHAR(100), IN fullnameValue VARCHAR(100), IN passwordValue VARCHAR(100), IN profileImageValue VARCHAR(550), OUT return_id INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
  
        INSERT INTO admin (admin_type, device_id, device_token, device_type, email, fullname, password, profile_img_relative_path) 
        VALUES (adminTypeValue, deviceIdValue, deviceTokenValue, deviceTypeValue, emailValue, fullnameValue, passwordValue, profileImageValue);
    
        SET return_id = LAST_INSERT_ID();
    END`);
      });
};
