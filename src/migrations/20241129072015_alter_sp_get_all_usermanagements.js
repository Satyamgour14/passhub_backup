/**
 * Modified with add status key.
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_all_usermanagements`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_all_usermanagements(
                IN searchValue VARCHAR(100),
                IN roleValue INT,
                IN limitValue INT,
                IN offsetValue INT
                )
                NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

                BEGIN
                DECLARE sql_query TEXT;
                DECLARE search_pattern VARCHAR(105);

                -- Base query
                SET @sql_query = '
                    SELECT
                        um.id, um.name, um.email as invited_email, admin.email, role, admin.profile_img_relative_path, 
                        CASE WHEN sub_admin_id IS NULL THEN 0 ELSE 1 END AS status
                    FROM admin_user_management um
                    LEFT JOIN admin on sub_admin_id = admin.id
                    WHERE 1 = 1'; -- Placeholder for dynamic conditions

                -- Role filtering logic
                IF roleValue = 1 OR roleValue = 2 THEN
                    SET @sql_query = CONCAT(@sql_query, ' AND role = ', roleValue);
                END IF;

                -- Search value condition
                IF searchValue != '' THEN
                    SET @search_pattern = CONCAT('%', searchValue, '%');
                    SET @sql_query = CONCAT(@sql_query, ' AND um.name LIKE ?');
                END IF;

                -- Add LIMIT and OFFSET
                SET @sql_query = CONCAT(@sql_query, ' ORDER BY um.id DESC LIMIT ? OFFSET ?');

                -- Prepare the query
                PREPARE final_query FROM @sql_query;

                SET @limitValue = limitValue;
                SET @offsetValue = offsetValue;

                -- Execute based on provided parameters
                IF searchValue != '' THEN
                    EXECUTE final_query USING @search_pattern, @limitValue, @offsetValue;
                ELSE
                    EXECUTE final_query USING @limitValue, @offsetValue;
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
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE get_all_usermanagements`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_all_usermanagements(
            IN searchValue VARCHAR(100),
            IN roleValue INT,
            IN limitValue INT,
            IN offsetValue INT
            )
            NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

            BEGIN
            DECLARE sql_query TEXT;
            DECLARE search_pattern VARCHAR(105);

            -- Base query
            SET @sql_query = '
                SELECT
                    id, name, email, role, 
                    CASE WHEN sub_admin_id IS NULL THEN 0 ELSE 1 END AS status
                FROM admin_user_management 
                WHERE 1 = 1'; -- Placeholder for dynamic conditions

            -- Role filtering logic
            IF roleValue = 1 OR roleValue = 2 THEN
                SET @sql_query = CONCAT(@sql_query, ' AND role = ', roleValue);
            END IF;

            -- Search value condition
            IF searchValue != '' THEN
                SET @search_pattern = CONCAT('%', searchValue, '%');
                SET @sql_query = CONCAT(@sql_query, ' AND name LIKE ?');
            END IF;

            -- Add LIMIT and OFFSET
            SET @sql_query = CONCAT(@sql_query, ' ORDER BY id DESC LIMIT ? OFFSET ?');

            -- Prepare the query
            PREPARE final_query FROM @sql_query;

            SET @limitValue = limitValue;
            SET @offsetValue = offsetValue;

            -- Execute based on provided parameters
            IF searchValue != '' THEN
                EXECUTE final_query USING @search_pattern, @limitValue, @offsetValue;
            ELSE
                EXECUTE final_query USING @limitValue, @offsetValue;
            END IF;

            -- Cleanup
            DEALLOCATE PREPARE final_query;
            END;`);
    })
};