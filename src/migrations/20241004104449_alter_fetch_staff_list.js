/**
 * remove the additional conditions to fetch count
 * renanme the procedure fetch_staff_list_or_count to fetch_staff_list
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_staff_list_or_count`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_staff_list(
            IN organizationId BIGINT, 
            IN organizerId BIGINT, 
            IN searchText VARCHAR(100), 
            IN fetchLimit INT, 
            IN fetchOffset INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 

        BEGIN
        DECLARE sql_query TEXT;

        SET @sql_query = CONCAT('SELECT organizer_staff_members.id AS staff_id,
                        organizer_staff_members.name AS invited_name,
                        organizer_staff_members.email AS invited_email,
                        organizer_staff_members.role,
                        CASE
                            WHEN organizer_staff_members.member_user_id IS NOT NULL THEN 1 ELSE 0
                        END AS signup_status,
                        users.id AS user_id,
                        users.first_name AS first_name,
                        users.last_name AS last_name,
                        users.email AS user_email,
                        COALESCE(
                            users.user_image_relative_path, 
                            organizer_staff_members.image_relative_path, 
                            NULL
                        ) AS user_image, 
                        IF(organizer_staff_members.member_user_id = organizer_staff_members.created_by, 1, 0) AS isMainOrganizer

                        FROM organizer_staff_members
                        LEFT JOIN users ON users.id = organizer_staff_members.member_user_id 
                        WHERE
                        (( organizer_staff_members.organization_id = ? 
                            AND organizer_staff_members.member_user_id != ?
                            ) OR organizer_staff_members.member_user_id IS NULL 
                        ) 
                        AND (( users.is_deleted = 0 AND users.status = 1) OR users.id IS NULL)'
                    );

                    IF searchText != '' THEN
                        SET @sql_query = CONCAT(@sql_query, " AND (
                            organizer_staff_members.name LIKE ? 
                            OR organizer_staff_members.email LIKE ? 
                        )");
                    END IF;

                    SET @sql_query = CONCAT(@sql_query,' ORDER BY organizer_staff_members.id DESC LIMIT ? OFFSET ?');

                    PREPARE final_query FROM @sql_query;
                    SET @organizationId = organizationId; 
                    SET @organizerId = organizerId; 
                    SET @fetchLimit = fetchLimit; 
                    SET @fetchOffset = fetchOffset; 

                    IF searchText != '' THEN
                        SET @search_param = CONCAT('%', searchText, '%');
                        EXECUTE final_query USING @organizationId, @organizerId, @search_param, @search_param, @fetchLimit, @fetchOffset;
                    ELSE
                        EXECUTE final_query USING @organizationId, @organizerId, @fetchLimit, @fetchOffset;
                    END IF;

                    DEALLOCATE PREPARE final_query;

    END`);
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_staff_list`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_staff_list_or_count(
            IN organizationId INT,
            IN organizerId INT,
            IN searchText VARCHAR(100),
            IN fetchLimit INT,
            IN fetchOffset INT,
            IN fetchType INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                    
        BEGIN
        
            DECLARE sql_query TEXT;
        
            IF fetchType = 1 THEN 
                SET @sql_query = 'SELECT COUNT(organizer_staff_members.id) AS staff_members_count FROM organizer_staff_members ';
            ELSE
                SET @sql_query = CONCAT('SELECT organizer_staff_members.id AS staff_id,
                organizer_staff_members.name AS invited_name,
                organizer_staff_members.email AS invited_email,
                organizer_staff_members.role,
                CASE
                    WHEN organizer_staff_members.member_user_id IS NOT NULL THEN 1 ELSE 0
                END AS signup_status,
                users.id AS user_id,
                users.first_name AS first_name,
                users.last_name AS last_name,
                users.email AS user_email,
                COALESCE(
                    users.user_image_relative_path, 
                    organizer_staff_members.image_relative_path, 
                    NULL
                ) AS user_image, 
                IF(organizer_staff_members.member_user_id = organizer_staff_members.created_by, 1, 0) AS isMainOrganizer

                FROM organizer_staff_members
                LEFT JOIN users ON users.id = organizer_staff_members.member_user_id 
                WHERE organizer_staff_members.organization_id = ', organizationId);
        
            END IF;
        
            IF fetchType = 1 THEN 
                SET @sql_query = CONCAT(@sql_query, ' WHERE organizer_staff_members.organization_id = ', organizationId );
            END IF;

         
            SET @sql_query = CONCAT(@sql_query, " AND ( organizer_staff_members.member_user_id != ", organizerId, " OR organizer_staff_members.member_user_id IS NULL )");
            
            IF fetchType != 1 THEN
                SET @sql_query = CONCAT(@sql_query, " AND (users.is_deleted = 0 AND users.status = 1 OR users.id IS NULL) ");
            END IF;

            IF searchText != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND (
                    organizer_staff_members.name LIKE '%", searchText, "%' COLLATE utf8mb4_general_ci
                    OR organizer_staff_members.email LIKE '%", searchText, "%' COLLATE utf8mb4_general_ci
                )");
            END IF;

            IF fetchType != 1 THEN
                SET @sql_query = CONCAT(@sql_query,' ORDER BY organizer_staff_members.id DESC 
                    LIMIT ', fetchLimit, ' OFFSET ', fetchOffset);
            END IF;
        
            PREPARE final_query FROM @sql_query;
            EXECUTE final_query;
            DEALLOCATE PREPARE final_query;
        
        END
        `);
    })
};
