/**
 * modified search query
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_staff_list`)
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
        DECLARE search_param VARCHAR(105);

        -- Base query
        SET @sql_query = CONCAT(
            'SELECT 
                organizer_staff_members.id AS staff_id,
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
                COALESCE(users.user_image_relative_path, organizer_staff_members.image_relative_path, NULL) AS user_image,
                IF(organizer_staff_members.member_user_id = organizer_staff_members.created_by, 1, 0) AS isMainOrganizer
            FROM organizer_staff_members
            LEFT JOIN users ON users.id = organizer_staff_members.member_user_id
            WHERE 
                (organizer_staff_members.organization_id = ? 
                AND (organizer_staff_members.member_user_id != ?
            OR organizer_staff_members.member_user_id IS NULL))
            AND ((users.is_deleted = 0 AND users.status = 1) OR users.id IS NULL)
            '
        );

        -- Add search condition if searchText is provided
        IF TRIM(searchText) != '' THEN
            SET @sql_query = CONCAT(@sql_query, 
                ' AND (
                    ( organizer_staff_members.member_user_id IS NULL 
                        AND (organizer_staff_members.name LIKE ? OR organizer_staff_members.email LIKE ?))
				OR 
                (organizer_staff_members.member_user_id IS NOT NULL 
                    AND (CONCAT(users.first_name, " ", users.last_name) LIKE ? OR users.email LIKE ?))
                )'
            );
        END IF;

        -- Add LIMIT and OFFSET
        SET @sql_query = CONCAT(@sql_query, ' ORDER BY organizer_staff_members.id DESC LIMIT ? OFFSET ?');

        -- Prepare the query
        PREPARE final_query FROM @sql_query;

        -- Set parameters
        SET @organizationId = organizationId; 
        SET @organizerId = organizerId; 
        SET @fetchLimit = fetchLimit; 
        SET @fetchOffset = fetchOffset; 

        -- Execute query based on whether searchText is provided
        IF TRIM(searchText) != '' THEN
            SET @search_param = CONCAT('%', TRIM(searchText), '%');
            EXECUTE final_query USING @organizationId, @organizerId, @search_param, @search_param, @search_param, @search_param, @fetchLimit, @fetchOffset;
        ELSE
            EXECUTE final_query USING @organizationId, @organizerId, @fetchLimit, @fetchOffset;
        END IF;

        -- Cleanup
        DEALLOCATE PREPARE final_query;
        END;`);
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_staff_list`)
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
        DECLARE search_param VARCHAR(105);

        -- Base query
        SET @sql_query = CONCAT(
            'SELECT 
                organizer_staff_members.id AS staff_id,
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
                COALESCE(users.user_image_relative_path, organizer_staff_members.image_relative_path, NULL) AS user_image,
                IF(organizer_staff_members.member_user_id = organizer_staff_members.created_by, 1, 0) AS isMainOrganizer
            FROM organizer_staff_members
            LEFT JOIN users ON users.id = organizer_staff_members.member_user_id
            WHERE 
                (organizer_staff_members.organization_id = ? 
                AND (organizer_staff_members.member_user_id != ?
            OR organizer_staff_members.member_user_id IS NULL))
            AND ((users.is_deleted = 0 AND users.status = 1) OR users.id IS NULL)
            '
        );

        -- Add search condition if searchText is provided
        IF TRIM(searchText) != '' THEN
            SET @sql_query = CONCAT(@sql_query, 
                ' AND (
                    organizer_staff_members.name LIKE ? 
                    OR organizer_staff_members.email LIKE ?
                )'
            );
        END IF;

        -- Add LIMIT and OFFSET
        SET @sql_query = CONCAT(@sql_query, ' ORDER BY organizer_staff_members.id DESC LIMIT ? OFFSET ?');

        -- Prepare the query
        PREPARE final_query FROM @sql_query;

        -- Set parameters
        SET @organizationId = organizationId; 
        SET @organizerId = organizerId; 
        SET @fetchLimit = fetchLimit; 
        SET @fetchOffset = fetchOffset; 

        -- Execute query based on whether searchText is provided
        IF TRIM(searchText) != '' THEN
            SET @search_param = CONCAT('%', TRIM(searchText), '%');
            EXECUTE final_query USING @organizationId, @organizerId, @search_param, @search_param, @fetchLimit, @fetchOffset;
        ELSE
            EXECUTE final_query USING @organizationId, @organizerId, @fetchLimit, @fetchOffset;
        END IF;

        -- Cleanup
        DEALLOCATE PREPARE final_query;
        END;`);
    })
};
