/**
 * rename column segmentTemplate to segment
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS assignOrUnassignSegment`)
    .then(() => {
        return knex.raw(`
            CREATE PROCEDURE assignOrUnassignSegment(
                IN segmentName VARCHAR(50), 
                IN userIdValue BIGINT, 
                IN actionType INT,
                IN appTypeValue TINYINT(1)
            ) 
            NOT DETERMINISTIC 
            CONTAINS SQL 
            SQL SECURITY DEFINER
            BEGIN
                IF actionType = 1 THEN
                    -- Insert into users_segments
                    INSERT INTO users_segments (userId, appType, segment) 
                    VALUES (userIdValue, appTypeValue, segmentName);
                ELSEIF actionType = 0 THEN
                    -- Delete from users_segments
                    DELETE FROM users_segments 
                    WHERE userId = userIdValue 
                        AND segment = segmentName 
                        AND appType = appTypeValue;
                END IF;
            END;
        `)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE assignOrUnassignSegment`)
    .then(() => {
        return knex.raw(`
            CREATE PROCEDURE assignOrUnassignSegment(
                IN segmentName VARCHAR(50), 
                IN userIdValue BIGINT, 
                IN actionType INT,
                IN appTypeValue TINYINT(1)
            ) 
            NOT DETERMINISTIC 
            CONTAINS SQL 
            SQL SECURITY DEFINER
            BEGIN
                IF actionType = 1 THEN
                    -- Insert into users_segments
                    INSERT INTO users_segments (userId, appType, segmentTemplate) 
                    VALUES (userIdValue, appTypeValue, segmentName);
                ELSEIF actionType = 0 THEN
                    -- Delete from users_segments
                    DELETE FROM users_segments 
                    WHERE userId = userIdValue 
                        AND segmentTemplate = segmentName 
                        AND appType = appTypeValue;
                END IF;
            END;
        `)
    });
};
