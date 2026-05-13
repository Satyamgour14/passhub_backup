/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS change_language`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE change_language(
            IN userId BIGINT,
            IN appType INT,
            IN deviceId VARCHAR(100),
            IN language VARCHAR(10)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        
        UPDATE user_session
        SET language = language
        WHERE user_id = userId AND app_type = appType AND device_id = deviceId;`)
    })

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.raw(`DROP PROCEDURE change_language`);
};
