/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_user_social_email`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_user_social_email(
                IN socialEmailValue VARCHAR(100), 
                IN socialKeyValue VARCHAR(50), 
                IN socialTypeValue INT,
                IN userIdValue INT) 
                NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                UPDATE users_linked_accounts 
                SET social_email = socialEmailValue 
                WHERE social_key = socialKeyValue 
                    AND social_type = socialTypeValue
                    AND user_id = userIdValue;`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_user_social_email`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE update_user_social_email(IN socialEmailValue VARCHAR(100), IN socialKeyValue VARCHAR(50), IN socialTypeValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update users_linked_accounts set social_email = socialEmailValue where social_key = socialKeyValue and social_type = socialTypeValue`)
    });
};
