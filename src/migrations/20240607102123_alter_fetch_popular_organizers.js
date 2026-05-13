/**
 * Modified organizer count with distance.
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_popular_organizers`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_popular_organizers(IN latitudeValue DECIMAL(11,8), IN longitudeValue DECIMAL(11,8), IN userIdValue INT, IN limitValue INT, IN offsetValue INT, IN distanceFromValue INT, IN distanceToValue INT, IN fetchCount INT, IN searchValue VARCHAR(100)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
                DECLARE sql_query TEXT;
                
                IF fetchCount = 1 THEN
                    SET @sql_query = 
                        'SELECT COUNT(DISTINCT users.id) AS organizers_count';
                ELSE
                    SET @sql_query = 
                        'SELECT users.id, 
                                first_name, 
                                last_name, 
                                organization.organization_name, 
                                (CASE WHEN users_favourites.object_id IS NOT NULL THEN 1 ELSE 0 END) AS favourite_status, 
                                COUNT(DISTINCT fav_count.user_id) AS favourites_count, 
                                user_image_relative_path';
                END IF;
            
                SET @sql_query = CONCAT(@sql_query, 
                    ', ROUND(6371 * 2 * ASIN(SQRT(
                        POWER(SIN(RADIANS(latitude - ?) / 2), 2) +
                        COS(RADIANS(?)) * COS(RADIANS(latitude)) * 
                        POWER(SIN(RADIANS(longitude - ?) / 2), 2)
                    )), 2) AS distance 
                    FROM users 
                    LEFT JOIN users_favourites ON users_favourites.object_id = users.id
                        AND users_favourites.user_id = ? 
                        AND users_favourites.object_type = 2
                        LEFT JOIN organization ON organization.organizer_id = users.id
                        LEFT JOIN users_favourites AS fav_count ON fav_count.object_id = users.id 
                        AND fav_count.object_type = 2 ');
            
                SET @sql_query = CONCAT(@sql_query, 
                    ' WHERE user_type = 2
                     AND status = 1 
                     AND is_deleted = 0
                     AND fav_count.object_id IS NOT NULL ');
                    
                IF searchValue != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND (organization.organization_name LIKE '%", searchValue, "%' COLLATE utf8mb4_general_ci )");                                    
                END IF;
                 
                IF fetchCount = 1 THEN
                SET @sql_query = CONCAT(@sql_query,
                        ' HAVING distance BETWEEN ', distanceFromValue, ' AND ', distanceToValue);        
                END IF;
                    
                IF fetchCount != 1 THEN
                    SET @sql_query = CONCAT(@sql_query,
                        ' GROUP BY users.id HAVING distance BETWEEN ', distanceFromValue, ' AND ', distanceToValue, '  ORDER BY COUNT(DISTINCT fav_count.user_id) DESC, distance DESC');
                END IF;
                
                IF fetchCount != 1 THEN
                    SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', offsetValue);
                END IF;
            
                PREPARE final_query FROM @sql_query;

                SET @latitudeValue = latitudeValue;
                SET @longitudeValue = longitudeValue;
                SET @userIdValue = userIdValue;

                EXECUTE final_query USING @latitudeValue, @latitudeValue, @longitudeValue, @userIdValue;
                DEALLOCATE PREPARE final_query;
            END`
            );
        });

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_popular_organizers`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_popular_organizers(IN latitudeValue DECIMAL(11,8), IN longitudeValue DECIMAL(11,8), IN userIdValue INT, IN limitValue INT, IN offsetValue INT, IN distanceFromValue INT, IN distanceToValue INT, IN fetchCount INT, IN searchValue VARCHAR(100)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
                DECLARE sql_query TEXT;
                
                IF fetchCount = 1 THEN
                    SET @sql_query = 
                        'SELECT COUNT(users.id) AS organizers_count';
                ELSE
                    SET @sql_query = 
                        'SELECT users.id, 
                                first_name, 
                                last_name, 
                                organization.organization_name, 
                                (CASE WHEN users_favourites.object_id IS NOT NULL THEN 1 ELSE 0 END) AS favourite_status, 
                                COUNT(DISTINCT fav_count.user_id) AS favourites_count, 
                                user_image_relative_path';
                END IF;
            
                SET @sql_query = CONCAT(@sql_query, 
                    ', ROUND(6371 * 2 * ASIN(SQRT(
                        POWER(SIN(RADIANS(latitude - ?) / 2), 2) +
                        COS(RADIANS(?)) * COS(RADIANS(latitude)) * 
                        POWER(SIN(RADIANS(longitude - ?) / 2), 2)
                    )), 2) AS distance 
                    FROM users 
                    LEFT JOIN users_favourites ON users_favourites.object_id = users.id
                        AND users_favourites.user_id = ? 
                        AND users_favourites.object_type = 2
                        LEFT JOIN organization ON organization.organizer_id = users.id');
                    
                IF fetchCount != 1 THEN
                    SET @sql_query = CONCAT(@sql_query,
                        ' LEFT JOIN users_favourites AS fav_count ON fav_count.object_id = users.id 
                        AND fav_count.object_type = 2 ');
                END IF;
            
                SET @sql_query = CONCAT(@sql_query, 
                    ' WHERE user_type = 2 
                     AND status = 1 
                     AND is_deleted = 0');
                    
                IF searchValue != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND (organization.organization_name LIKE '%", searchValue, "%' COLLATE utf8mb4_general_ci )");                                    
                END IF;
                                     
                    
                IF fetchCount != 1 THEN
                    SET @sql_query = CONCAT(@sql_query,
                        ' GROUP BY users.id
                         HAVING distance BETWEEN ', distanceFromValue, ' AND ', distanceToValue, 
                         ' ORDER BY COUNT(DISTINCT fav_count.user_id) DESC, distance DESC');
                END IF;
                
                IF fetchCount != 1 THEN
                    SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', offsetValue);
                END IF;
            
                PREPARE final_query FROM @sql_query;

                SET @latitudeValue = latitudeValue;
                SET @longitudeValue = longitudeValue;
                SET @userIdValue = userIdValue;

                EXECUTE final_query USING @latitudeValue, @latitudeValue, @longitudeValue, @userIdValue;
                DEALLOCATE PREPARE final_query;
            END`
            )
        })

};