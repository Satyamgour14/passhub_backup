/**
 * -Remove fetch count condition. 
 * -Simplify the select query.
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_favourite_organizers`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_favourite_organizers(
                    IN userIdValue INT,
                    IN limitValue INT,
                    IN offsetValue INT
                )
                NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

                BEGIN
                -- Prepare the query with proper joins and parameterized values
                SELECT
                    users_favourites.object_id AS organizer_id,
                    users.first_name,
                    users.last_name,
                    organization.organization_name,
                    COALESCE(org_follower.follower_id, 0) AS favourite_status, -- Checking if the follower exists
                    users.user_image_relative_path

                FROM users_favourites
                LEFT JOIN users ON users_favourites.object_id = users.id
                LEFT JOIN organization ON organization.organizer_id = users.id
                LEFT JOIN organizers_followers ON organizers_followers.organizer_id = users.id -- Optional, depending on usage
                LEFT JOIN organizers_followers AS org_follower ON org_follower.follower_id = 1 -- Assuming you're checking if this user is a follower
                AND org_follower.organizer_id = users.id

                WHERE users_favourites.user_id = userIdValue AND users_favourites.object_type = 2
                ORDER BY users_favourites.added_datetime DESC
                LIMIT limitValue OFFSET offsetValue;
                END;`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_favourite_organizers`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetch_favourite_organizers(IN userIdValue INT, IN limitValue INT, IN offsetValue INT, IN fetchCount INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
            DECLARE sql_query TEXT;
            
            -- Check the value of fetchCount and build the SQL query accordingly
            IF fetchCount = 1 THEN
                SET @sql_query = 'SELECT COUNT(object_id) AS organizer_id';
            ELSE
                SET @sql_query = 'SELECT
                    object_id AS organizer_id,
                    first_name,
                    last_name,
                    organization.organization_name,
                    (CASE WHEN object_id IS NOT NULL THEN 1 ELSE 0 END) AS favourite_status,
                    user_image_relative_path';
            END IF;
            
            -- Append common SQL clauses
            SET @sql_query = CONCAT(@sql_query, ' FROM users_favourites');
            
            -- If fetchCount is not 1, add JOINs and additional clauses
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, '
                    LEFT JOIN users ON users_favourites.object_id = users.id
                    LEFT JOIN organizers_followers ON organizers_followers.organizer_id = users.id
                    LEFT JOIN organizers_followers AS org_follower ON org_follower.follower_id = 1 AND org_follower.organizer_id = users.id
                    LEFT JOIN organization ON organization.organizer_id = users.id');
            END IF;
            
            -- Add WHERE clause
            SET @sql_query = CONCAT(@sql_query, ' WHERE user_id = ? AND object_type = 2');
            
            -- If fetchCount is not 1, add GROUP BY and ORDER BY clauses
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, ' GROUP BY object_id ORDER BY added_datetime DESC');
            END IF;
            
            -- If fetchCount is not 1, add LIMIT and OFFSET
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', offsetValue);
            END IF;
            
            -- Prepare and execute the final query
            PREPARE final_query FROM @sql_query;
            SET @userIdValue = userIdValue;
            EXECUTE final_query USING @userIdValue;
            DEALLOCATE PREPARE final_query;
        END`
        );
    });
};