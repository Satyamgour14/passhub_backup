/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_user_social_account`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_user_social_account(
                IN socialKeyValue VARCHAR(50), 
                IN socialEmailValue VARCHAR(100), 
                IN socialTypeValue INT, 
                IN userIdValue INT, 
                IN socialKey VARCHAR(50), 
                IN socialType INT) 
                NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                UPDATE users_linked_accounts 
                SET social_key = socialKeyValue, 
                    social_email = socialEmailValue, 
                    social_type = socialTypeValue 
                WHERE social_key = socialKey 
                    AND social_type = socialType
                    AND user_id = userIdValue;`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_user_social_account`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE update_user_social_account(IN organizerIdValue INT, IN socialKeyValue VARCHAR(50), IN socialEmailValue VARCHAR(100), IN socialTypeValue INT, IN socialKey VARCHAR(50), IN socialType INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update users_linked_accounts set user_id = organizerIdValue, social_key = socialKeyValue, social_email = socialEmailValue, social_type = socialTypeValue where social_key = socialKey and social_type = socialType`)
    });
};
