/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_linked_social_accounts`)
        .then(() => {
            return knex.raw(`
                CREATE PROCEDURE fetch_linked_social_accounts(
                    IN userId BIGINT
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                BEGIN
                    SELECT IF(COUNT(*) > 0, 1, 0) AS google 
                        FROM users_linked_accounts
                        WHERE user_id = userId
                        AND social_type = 1;
            END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_linked_social_accounts`)
};
