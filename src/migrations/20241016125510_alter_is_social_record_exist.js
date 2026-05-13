/**
 * also check social key existance from this procedure
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS is_social_record_exist`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE is_social_record_exist(
            IN socialType INT, 
            IN socialKey VARCHAR(100), 
            IN userId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            DECLARE recordCount INT;

            SELECT COUNT(*) INTO recordCount
            FROM users_linked_accounts
            WHERE (social_type = socialType AND user_id = userId) OR social_key = socialKey;

            IF recordCount > 0 THEN
                SELECT 1 AS result;
            ELSE
                SELECT 0 AS result;
            END IF;
        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE is_social_record_exist`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE is_social_record_exist(
            IN socialType INT, 
            IN userId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            DECLARE recordCount INT;

            SELECT COUNT(*) INTO recordCount
            FROM users_linked_accounts
            WHERE social_type = socialType
                AND user_id = userId;

            IF recordCount > 0 THEN
                SELECT 1 AS result;
            ELSE
                SELECT 0 AS result;
            END IF;
        END`)
    });
};