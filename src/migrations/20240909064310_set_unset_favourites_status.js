/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_unset_favorite_status`)
    .then(() => knex.raw(`DROP PROCEDURE IF EXISTS get_favorite_status`))
    .then(() => knex.raw(`DROP PROCEDURE IF EXISTS unset_favorite_status`))
    .then(() => knex.raw(`DROP PROCEDURE IF EXISTS set_favorite_status`))
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE set_unset_favorite_status(
                IN userIdValue BIGINT, 
                IN objectIdValue BIGINT, 
                IN objectTypeValue INT,
                OUT return_id INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 

            BEGIN
                DECLARE EXIT HANDLER FOR SQLEXCEPTION
                BEGIN
                    ROLLBACK;
                    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'CHANGE_FAVOURITE_STATUS_FAILED';
                END;

                -- Start transaction
                START TRANSACTION;

                -- Check if favourite record already exists
                IF EXISTS (
                    SELECT 1 
                    FROM users_favourites 
                    WHERE user_id = userIdValue 
                    AND object_id = objectIdValue 
                    AND object_type = objectTypeValue
                ) THEN
                    -- If exists, delete the record
                    DELETE FROM users_favourites 
                    WHERE user_id = userIdValue 
                        AND object_id = objectIdValue 
                        AND object_type = objectTypeValue;

                    -- Set return_id 0 to indicate deletion
                    SET return_id = 0;
                ELSE
                    -- If not exists, insert the record
                    INSERT INTO users_favourites (
                        user_id, object_id, object_type) 
                    VALUES (
                        userIdValue, objectIdValue, objectTypeValue);
                    
                    -- Return the last inserted ID
                    SET return_id = LAST_INSERT_ID();
                END IF;

                -- Commit the transaction
                COMMIT;

            END`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE set_unset_favorite_status`);    
};
