/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_forgot_pass_code`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_forgot_pass_code(
                IN otpValue INT, 
                IN emailValue VARCHAR(100)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            UPDATE users 
            SET forgot_pass_code = otpValue 
            WHERE email = emailValue;`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_forgot_pass_code`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE update_forgot_pass_code(IN otpValue INT, IN emailValue VARCHAR(100), IN userTypeValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update users set forgot_pass_code = otpValue where user_type = userTypeValue and email = emailValue`)
    });
};
