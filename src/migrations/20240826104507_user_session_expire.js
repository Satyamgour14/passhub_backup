/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS user_session_expire`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE user_session_expire(
        IN deviceId VARCHAR(200), 
        IN appType INT
    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER       
        
        BEGIN
            DELETE FROM user_session 
            WHERE app_type = appType 
                AND device_id = deviceId;
        END`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE user_session_expire`)
};
