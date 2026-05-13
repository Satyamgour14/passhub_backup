/**
 * Allow user type 2 for organizer to fetch profile details
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_scanner_profile_details`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_scanner_profile_details(IN userIdValue INT)
            NOT DETERMINISTIC
            CONTAINS SQL
            SQL SECURITY DEFINER
            SELECT 
                first_name AS firstName,
                last_name AS lastName,
                email,
                user_image_relative_path AS profileImage,
                signup_type
            FROM 
                users
           
            WHERE 
                users.id = userIdValue 
                AND (user_type = 3 OR  user_type = 2)
                AND is_deleted = 0 
                AND status = 1 
            LIMIT 1`
            );
        });

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_scanner_profile_details`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_scanner_profile_details(IN userIdValue INT)
                NOT DETERMINISTIC
                CONTAINS SQL
                SQL SECURITY DEFINER
                SELECT 
                    first_name AS firstName,
                    last_name AS lastName,
                    email,
                    user_image_relative_path AS profileImage,
                    signup_type
                FROM 
                    users
               
                WHERE 
                    users.id = userIdValue 
                    AND user_type = 3 
                    AND is_deleted = 0 
                    AND status = 1 
                LIMIT 1`
            )
        })

};