/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.raw(`DROP PROCEDURE IF EXISTS save_organizer_gallery_images`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE save_organizer_gallery_images(IN imageNameValue VARCHAR(550), IN organizerIdValue INT, IN uploadedAtValue VARCHAR(20), OUT return_Id INT)
      BEGIN
      DECLARE sql_query TEXT;
      
         SET @sql_query = CONCAT('INSERT INTO organizer_gallery (
              gallery_image_relative_path, organizer_id, uploaded_at
          ) VALUES (?,?,?)');
          
      PREPARE dynamic_sql FROM @sql_query;
      SET @imageNameValue = imageNameValue;
      SET @organizerIdValue = organizerIdValue;
      SET @uploadedAtValue = uploadedAtValue;
  
      EXECUTE dynamic_sql USING @imageNameValue, @organizerIdValue, @uploadedAtValue;
                      
      SET return_id = LAST_INSERT_ID();
                      
      DEALLOCATE PREPARE dynamic_sql;
      END`)
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.raw(`DROP PROCEDURE save_organizer_gallery_images`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE save_organizer_gallery_images(IN imageNameValue VARCHAR(100), IN organizerIdValue INT, IN uploadedAtValue VARCHAR(20), OUT return_Id INT)
        BEGIN
        DECLARE sql_query TEXT;
        
           SET @sql_query = CONCAT('INSERT INTO organizer_gallery (
                gallery_image_relative_path, organizer_id, uploaded_at
            ) VALUES (?,?,?)');
            
        PREPARE dynamic_sql FROM @sql_query;
        SET @imageNameValue = imageNameValue;
        SET @organizerIdValue = organizerIdValue;
        SET @uploadedAtValue = uploadedAtValue;
    
        EXECUTE dynamic_sql USING @imageNameValue, @organizerIdValue, @uploadedAtValue;
                        
        SET return_id = LAST_INSERT_ID();
                        
        DEALLOCATE PREPARE dynamic_sql;
        END`)
    })
};
