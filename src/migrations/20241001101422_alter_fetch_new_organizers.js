/**
 * simplify the query remove marge conditional statment
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_new_organizers`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_new_organizers(
                IN latitudeValue DECIMAL(11,8), 
                IN longitudeValue DECIMAL(11,8), 
                IN userIdValue INT, IN limitValue INT, 
                IN offsetValue INT, 
                IN distanceFromValue INT, 
                IN distanceToValue INT, 
                IN fetchCount INT, 
                IN searchValue VARCHAR(100)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            DECLARE sql_query TEXT;
            DECLARE distance_formula TEXT;
            
            SET @distance_formula = CONCAT('ROUND(6371 * 2 * ASIN(SQRT(
                    POWER(SIN(RADIANS(latitude -', latitudeValue,') / 2), 2) +
                    COS(RADIANS(',latitudeValue,')) * COS(RADIANS(latitude)) *
                    POWER(SIN(RADIANS(longitude -', longitudeValue,') / 2), 2)
                )), 2) AS distance ');

            IF fetchCount = 1 THEN
                SET @sql_query =  CONCAT('SELECT COUNT(DISTINCT users.id) AS new_organizers_count, ', @distance_formula);
            ELSE
                SET @sql_query = CONCAT('SELECT users.id, 
                    first_name, 
                    last_name, 
                    organization.organization_name, 
                    (CASE WHEN users_favourites.object_id IS NOT NULL THEN 1 ELSE 0 END) AS favourite_status, 
                    user_image_relative_path, ', @distance_formula);
            END IF;

            SET @sql_query = CONCAT(@sql_query, 
                ' FROM users
                INNER JOIN organizer_staff_members osm ON osm.member_user_id = users.id AND osm.member_user_id = osm.created_by 
                LEFT JOIN users_favourites ON users_favourites.object_id = users.id
                    AND users_favourites.user_id = ', userIdValue, ' 
                    AND users_favourites.object_type = 2
                LEFT JOIN organization ON organization.organizer_id = users.id
                WHERE user_type = 2 
                AND status = 1 
                AND is_deleted = 0');

            IF fetchCount = 1 THEN
                SET @sql_query = CONCAT(@sql_query,' HAVING distance BETWEEN ', distanceFromValue, ' AND ', distanceToValue);
            END IF;

            IF searchValue != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND (organization.organization_name LIKE '%", searchValue, "%' COLLATE utf8mb4_general_ci)");
            END IF;

            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query,
                    ' GROUP BY users.id
                    HAVING distance BETWEEN ', distanceFromValue, ' AND ', distanceToValue, 
                    ' ORDER BY users.created_at DESC, distance DESC LIMIT ', limitValue, ' OFFSET ', offsetValue);
            END IF;

            PREPARE final_query FROM @sql_query;
            EXECUTE final_query;
            DEALLOCATE PREPARE final_query;
        END`);
        });

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_new_organizers`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_new_organizers(IN latitudeValue DECIMAL(11,8), IN longitudeValue DECIMAL(11,8), IN userIdValue INT, IN limitValue INT, IN offsetValue INT, IN distanceFromValue INT, IN distanceToValue INT, IN fetchCount INT, IN searchValue VARCHAR(100)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
DECLARE sql_query TEXT;

IF fetchCount = 1 THEN
    SET @sql_query = 'SELECT COUNT(DISTINCT users.id) AS new_organizers_count';
ELSE
    SET @sql_query = 'SELECT users.id, 
                            first_name, 
                            last_name, 
                            organization.organization_name, 
                            (CASE WHEN users_favourites.object_id IS NOT NULL THEN 1 ELSE 0 END) AS favourite_status, 
                            user_image_relative_path';
END IF;

IF fetchCount != 1 THEN
    SET @sql_query = CONCAT(@sql_query, 
        ' , ROUND(6371 * 2 * ASIN(SQRT(
            POWER(SIN(RADIANS(latitude -', latitudeValue,') / 2), 2) +
            COS(RADIANS(',latitudeValue,')) * COS(RADIANS(latitude)) *
            POWER(SIN(RADIANS(longitude -', longitudeValue,') / 2), 2)
        )), 2) AS distance ');
END IF;                        

SET @sql_query = CONCAT(@sql_query, 
    '
    FROM users                
    
    INNER JOIN organizer_staff_members osm ON osm.member_user_id = users.id AND osm.member_user_id = osm.created_by 

    LEFT JOIN users_favourites ON users_favourites.object_id = users.id
        AND users_favourites.user_id = ', userIdValue, ' 
        AND users_favourites.object_type = 2
    LEFT JOIN organization ON organization.organizer_id = users.id
    WHERE user_type = 2 
    AND status = 1 
    AND is_deleted = 0');

IF fetchCount = 1 THEN
    SET @sql_query = CONCAT(@sql_query, 
        ' AND ROUND(6371 * 2 * ASIN(SQRT(
            POWER(SIN(RADIANS(latitude -', latitudeValue,') / 2), 2) +
            COS(RADIANS(',latitudeValue,')) * COS(RADIANS(latitude)) *
            POWER(SIN(RADIANS(longitude -', longitudeValue,') / 2), 2)
        )), 2) BETWEEN ', distanceFromValue, ' AND ', distanceToValue);
END IF;

IF searchValue != '' THEN
    SET @sql_query = CONCAT(@sql_query, " AND (organization.organization_name LIKE '%", searchValue, "%' COLLATE utf8mb4_general_ci)");
END IF;

IF fetchCount != 1 THEN
    SET @sql_query = CONCAT(@sql_query,
        ' GROUP BY users.id
         HAVING distance BETWEEN ', distanceFromValue, ' AND ', distanceToValue, 
         ' ORDER BY users.created_at DESC, distance DESC');
END IF;

IF fetchCount != 1 THEN
    SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', offsetValue);
END IF;

PREPARE final_query FROM @sql_query;
EXECUTE final_query;
DEALLOCATE PREPARE final_query;
END`
            );
        });
};