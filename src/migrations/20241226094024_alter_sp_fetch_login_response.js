/**
 * fetch language
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_login_response`)
    .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_login_response(
                IN user_id BIGINT
            )
            NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN 
                SELECT 
                    u.id, u.user_type, CONCAT(u.first_name, ' ', u.last_name) fullname, u.email, u.address, u.latitude, u.longitude, 
                    u.signup_type, u.user_image_relative_path, u.forgot_pass_code, u.notification_enable, u.language, sm.organization_id, sm.role
                FROM 
                    users u 
                LEFT JOIN 
                    organizer_staff_members sm ON u.id = sm.member_user_id 
                WHERE 
                    u.id = user_id;
            END`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_login_response`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_login_response(
            IN user_id BIGINT
        )
        NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN 
            SELECT 
                u.id, u.user_type, CONCAT(u.first_name, ' ', u.last_name) fullname, u.email, u.address, u.latitude, u.longitude, 
                u.signup_type, u.user_image_relative_path, u.forgot_pass_code, u.notification_enable,  sm.organization_id, sm.role
            FROM 
                users u 
            LEFT JOIN 
                organizer_staff_members sm ON u.id = sm.member_user_id 
            WHERE 
                u.id = user_id;
        END`)
    });
};
