/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_invited_user_management`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_invited_user_management(IN nameValue VARCHAR(100), IN roleValue INT, IN emailValue VARCHAR(100)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update admin_user_management set name = nameValue, role = roleValue where email = emailValue`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_invited_user_management`)
};
