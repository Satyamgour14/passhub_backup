/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_admin_password`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_admin_password(
                IN newPassword VARCHAR(100), 
                IN forgotPasswordCode VARCHAR(50),
                IN whereEmail VARCHAR(100)
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                UPDATE admin 
                SET password = newPassword,
                    forgot_pass_unique_code = forgotPasswordCode 
                WHERE email = whereEmail;`
            )
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_admin_password`);
};
