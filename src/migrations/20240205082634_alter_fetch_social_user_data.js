/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_social_user_data`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_social_user_data(
            IN social_key VARCHAR(200), 
            IN social_type TINYINT(1),
            IN user_type TINYINT(1)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        SELECT 
            ula.user_id, ula.social_key, ula.social_email, ula.social_type, u.user_type, u.status, u.is_deleted
        FROM users_linked_accounts ula 
        LEFT JOIN users u ON ula.user_id = u.id 
        WHERE ula.social_key = social_key 
            AND ula.social_type = social_type
            AND u.user_type = user_type;`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_social_user_data`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_social_user_data(IN social_key VARCHAR(200), IN social_type TINYINT(1)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT ula.user_id, ula.social_key, ula.social_email, ula.social_type, u.user_type, u.status, u.is_deleted FROM users_linked_accounts ula LEFT JOIN users u ON ula.user_id = u.id WHERE ula.social_key = social_key AND ula.social_type = social_type`)
      });
};
