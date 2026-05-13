/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS is_clone_events_cover_img`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE is_clone_events_cover_img(
        IN coverImgName VARCHAR(550),
        IN whereNotEventId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN 
            DECLARE recordCount INT;

            SELECT COUNT(*) INTO recordCount
            FROM events
            WHERE cover_image COLLATE utf8mb4_general_ci = coverImgName COLLATE utf8mb4_general_ci
            AND id != whereNotEventId; 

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
    return knex.raw(`DROP PROCEDURE IF EXISTS is_clone_events_cover_img`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE is_clone_events_cover_img(
        IN coverImgName VARCHAR(550),
        IN whereNotEventId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN 
            DECLARE recordCount INT;

            SELECT COUNT(*) INTO recordCount
            FROM events
            WHERE cover_image = coverImgName 
            AND id != whereNotEventId; 

            IF recordCount > 0 THEN
                SELECT 1 AS result;
            ELSE
                SELECT 0 AS result;
            END IF;
        END`)
    });
};
