/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS insert_session_info`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE insert_session_info(
        IN userId BIGINT,
        IN appType INT,
        IN deviceId VARCHAR(255), 
        IN deviceToken VARCHAR(255), 
        IN deviceType TINYINT(1), 
        IN language VARCHAR(20), 
        IN loggedInAt DATETIME
    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

    BEGIN
        INSERT INTO user_session(
            user_id, 
            app_type, 
            device_id, 
            device_token, 
            device_type, 
            language,
            logged_in_at
        ) 
        VALUES (
            userId, 
            appType, 
            deviceId, 
            deviceToken, 
            deviceType, 
            language,
            loggedInAt
        );
    END
    `)
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE insert_session_info`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE insert_session_info(
        IN userId BIGINT,
        IN appType INT,
        IN deviceId VARCHAR(255), 
        IN deviceToken VARCHAR(255), 
        IN deviceType TINYINT(1), 
        IN loggedInAt DATETIME
    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

    BEGIN
        INSERT INTO user_session(
            user_id, 
            app_type, 
            device_id, 
            device_token, 
            device_type, 
            logged_in_at
        ) 
        VALUES (
            userId, 
            appType, 
            deviceId, 
            deviceToken, 
            deviceType, 
            loggedInAt
        );
    END
    `)
    })
};
