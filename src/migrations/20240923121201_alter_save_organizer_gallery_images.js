/**
 * simplify the query dynamic to normal query 
 * applied bach insertion
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS save_organizer_gallery_images`)
      .then(() => {
        return knex.raw(`CREATE PROCEDURE save_organizer_gallery_images(
            IN galleryImages JSON,
            OUT return_id INT
        )
        
        BEGIN
        DECLARE imageNameValue TEXT;
        DECLARE organizerIdValue BIGINT;
        DECLARE uploadedAtValue DATETIME;
        DECLARE currentIndex INT DEFAULT 0;
        DECLARE totalImages INT;

        -- Get the total number of images in the JSON array
        SET totalImages = JSON_LENGTH(galleryImages);

        -- Loop through each image in the JSON array
        WHILE currentIndex < totalImages DO
            -- Extract individual image details from JSON
            SET imageNameValue = JSON_UNQUOTE(JSON_EXTRACT(galleryImages, CONCAT('$[', currentIndex, '].image_name')));
            SET organizerIdValue = JSON_UNQUOTE(JSON_EXTRACT(galleryImages, CONCAT('$[', currentIndex, '].organizer_id')));
            SET uploadedAtValue = JSON_UNQUOTE(JSON_EXTRACT(galleryImages, CONCAT('$[', currentIndex, '].uploaded_at')));

            -- Insert the image data into the organizer_gallery table
            INSERT INTO organizer_gallery (
            gallery_image_relative_path, organizer_id, uploaded_at
        ) VALUES (imageNameValue, organizerIdValue, uploadedAtValue);

        -- Increment the index
        SET currentIndex = currentIndex + 1;

        END WHILE;
                        
        -- Return the ID of the last inserted image
        SET return_id = LAST_INSERT_ID();
                        
        END`);
      })
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE save_organizer_gallery_images`)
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
  