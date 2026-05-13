/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_new_password`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE set_new_password(IN passwordValue VARCHAR(200), IN updatedAtValue VARCHAR(20), IN forgotPasswordValue VARCHAR(5), IN emailValue VARCHAR(100), IN userTypeValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update users set password = passwordValue, updated_at = updatedAtValue, forgot_pass_code = forgotPasswordValue where email = emailValue and user_type = userTypeValue`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE set_new_password`);
};
