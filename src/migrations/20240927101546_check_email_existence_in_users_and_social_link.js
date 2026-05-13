/**
 * droped check_is_email_social_linked
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS check_is_email_social_linked`)
    .then(() => knex.raw(`DROP PROCEDURE IF EXISTS check_email_existence_in_users_and_social_link`))
    .then(() => {
        return knex.raw(`CREATE PROCEDURE check_email_existence_in_users_and_social_link( 
            IN email VARCHAR(255)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN
            
            SELECT u.id as user_id, u.user_type, u.status, u.is_deleted
            FROM users u
            LEFT JOIN users_linked_accounts ula ON ula.user_id = u.id 
            WHERE u.email = email OR ula.social_email = email;
            
            END`);
        });
    };
    
    /**
     * @param { import("knex").Knex } knex
     * @returns { Promise<void> }
    */
   exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE check_email_existence_in_users_and_social_link`)
    .then(() => knex.raw(`DROP PROCEDURE IF EXISTS check_is_email_social_linked`))
    .then(() => {
        return knex.raw(`CREATE PROCEDURE check_email_existence_in_users_and_social_link( 
            IN email VARCHAR(255)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN
            
            SELECT u.user_type, u.status, u.is_deleted
            FROM users_linked_accounts ula
            LEFT JOIN users u ON u.id = ula.user_id
            WHERE ula.social_email = email;
            
            END`);
        });
};
