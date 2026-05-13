/**
 * This procedure use to check email existance in users_linked_accounts table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS check_is_email_social_linked`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE check_is_email_social_linked( 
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
    
    /**
     * @param { import("knex").Knex } knex
     * @returns { Promise<void> }
    */
   exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE check_is_email_social_linked`);
};
