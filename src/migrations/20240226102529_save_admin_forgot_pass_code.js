/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS save_forgot_password_code`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE save_forgot_password_code(
                IN adminEmail VARCHAR(100), 
                IN code INT
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                UPDATE admin 
                SET forgot_pass_unique_code = code 
                WHERE email = adminEmail;`
            )
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE save_forgot_password_code`);
};
