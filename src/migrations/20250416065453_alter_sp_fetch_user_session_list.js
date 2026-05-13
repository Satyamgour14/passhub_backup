/**
 * previous query not working for customer
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_user_session_list`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_user_session_list(
            IN staffId INT,
            IN userId BIGINT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
        BEGIN
            SELECT 
                us.app_type, 
                us.device_id 
            FROM user_session us
            LEFT JOIN organizer_staff_members osm ON osm.member_user_id = us.user_id
            WHERE (userId IS NOT NULL AND us.user_id = userId) OR (staffId IS NOT NULL AND osm.id = staffId);
        END`)
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_user_session_list`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_user_session_list(
            IN staffId INT,
            IN userId BIGINT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

        BEGIN
             SELECT 
                us.app_type, 
                us.device_id 
            FROM organizer_staff_members osm 
            INNER JOIN user_session us ON us.user_id = osm.member_user_id 
            WHERE (staffId IS NOT NULL AND osm.id = staffId) OR (userId IS NOT NULL AND us.user_id = userId);
        END`)
    })
};
