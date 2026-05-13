/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_gallery_images`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE fetch_gallery_images(IN organizerIdValue INT, IN fetchCount INT, IN limitValue INT, IN offsetValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
      DECLARE sql_query TEXT;
  
      IF fetchCount = 1 THEN
          SET @sql_query = 'SELECT count(id) as gallery_image_count';
      ELSE
          SET @sql_query = 'SELECT organizer_gallery.id, organizer_gallery.gallery_image_relative_path as gallery_image';
      END IF;
  
      SET @sql_query = CONCAT(@sql_query, ' FROM organizer_gallery WHERE organizer_gallery.organizer_id = ?'); 
  
      IF fetchCount != 1 THEN
          SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', offsetValue);
      END IF;
      
      PREPARE final_query FROM @sql_query;
      SET @organizerIdValue = organizerIdValue;
      EXECUTE final_query USING @organizerIdValue;
      DEALLOCATE PREPARE final_query;
  END`);
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_gallery_images`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetch_gallery_images(IN organizerIdValue INT, IN fetchCount INT, IN limitValue INT, IN offsetValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
            DECLARE sql_query TEXT;
        
            IF fetchCount = 1 THEN
                SET @sql_query = 'SELECT count(id) as gallery_image_count';
            ELSE
                SET @sql_query = 'SELECT organizer_gallery.gallery_image_relative_path as organizer_image';
            END IF;
        
            SET @sql_query = CONCAT(@sql_query, ' FROM organizer_gallery WHERE organizer_gallery.organizer_id = ?'); 
        
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', offsetValue);
            END IF;
            
            PREPARE final_query FROM @sql_query;
            SET @organizerIdValue = organizerIdValue;
            EXECUTE final_query USING @organizerIdValue;
            DEALLOCATE PREPARE final_query;
        END`
        );
    });
};
