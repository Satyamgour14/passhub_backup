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

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE get_all_usermanagements`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_all_usermanagements(IN searchValue VARCHAR(100), IN roleValue INT, IN limitValue INT, IN offsetValue INT, IN fetchCount INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
        DECLARE sql_query TEXT;
        
        IF fetchCount = 1 THEN
            SET @sql_query = ' SELECT COUNT(id) AS userManagementCount ';
        ELSE
            SET @sql_query = '
                SELECT
                id, name, email, role, CASE
                WHEN sub_admin_id IS NULL THEN 0
                 ELSE 1
                END AS status
                ';
        END IF;
    
        SET @sql_query = CONCAT(@sql_query, ' FROM admin_user_management ');

        IF roleValue = 1 THEN
            SET @sql_query = CONCAT(@sql_query, ' WHERE role = 1 ');
        ELSEIF roleValue = 2 THEN
            SET @sql_query = CONCAT(@sql_query, ' WHERE role = 2 ');
        END IF;
        
        
        IF searchValue != '' && roleValue = 0 THEN
            SET @sql_query = CONCAT(@sql_query, " WHERE (
                name LIKE '%", searchValue, "%'
            ) ");
        END IF;
        
        IF searchValue != '' && roleValue != 0 THEN
            SET @sql_query = CONCAT(@sql_query, " AND (
                name LIKE '%", searchValue, "%'
            ) ");
        END IF;
        
        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query, " ORDER BY admin_user_management.id DESC");
        END IF;
        
        IF fetchCount != 1 THEN
            SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', offsetValue);
        END IF;
    
        PREPARE final_query FROM @sql_query;
        EXECUTE final_query;
        DEALLOCATE PREPARE final_query;
    END`);
    })
};