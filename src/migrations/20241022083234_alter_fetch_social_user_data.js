/**
 * put static value instead of parameter if user_type = 2 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_social_user_data`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_social_user_data(
            IN social_key VARCHAR(200), 
            IN social_type TINYINT(1),
            IN user_type TINYINT(1)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER  BEGIN

        DECLARE sql_query TEXT;

        SET @sql_query = 'SELECT 
            ula.user_id, ula.social_key, ula.social_email, ula.social_type, u.user_type, u.status, u.is_deleted
        FROM users_linked_accounts ula 
        LEFT JOIN users u ON ula.user_id = u.id 
        WHERE ula.social_key = ? 
            AND ula.social_type = ?';

        IF user_type = 1 THEN
            SET @sql_query = CONCAT(@sql_query, ' AND u.user_type IN (1,2,3)');
        ELSEIF user_type = 2 THEN
            SET @sql_query = CONCAT(@sql_query, ' AND u.user_type = 2');
        ELSEIF user_type = 3 THEN
            SET @sql_query = CONCAT(@sql_query, ' AND u.user_type IN (2,3)');
        END IF;

        PREPARE final_query FROM @sql_query;

        SET @social_key = social_key;
        SET @social_type = social_type;

        EXECUTE final_query USING @social_key, @social_type;
        DEALLOCATE PREPARE final_query;
    END`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_social_user_data`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_social_user_data(
        IN social_key VARCHAR(200), 
        IN social_type TINYINT(1),
        IN user_type TINYINT(1)
    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER  BEGIN

    DECLARE sql_query TEXT;

    SET @sql_query = 'SELECT 
        ula.user_id, ula.social_key, ula.social_email, ula.social_type, u.user_type, u.status, u.is_deleted
    FROM users_linked_accounts ula 
    LEFT JOIN users u ON ula.user_id = u.id 
    WHERE ula.social_key = ? 
        AND ula.social_type = ?';

    IF user_type = 1 THEN
        SET @sql_query = CONCAT(@sql_query, ' AND u.user_type IN (1,2,3)');
    ELSEIF user_type = 2 THEN
        SET @sql_query = CONCAT(@sql_query, ' AND u.user_type = ', user_type);
    ELSEIF user_type = 3 THEN
        SET @sql_query = CONCAT(@sql_query, ' AND u.user_type IN (2,3)');
    END IF;

    PREPARE final_query FROM @sql_query;

    SET @social_key = social_key;
    SET @social_type = social_type;

    EXECUTE final_query USING @social_key, @social_type;
    DEALLOCATE PREPARE final_query;
END`)
    });
};
