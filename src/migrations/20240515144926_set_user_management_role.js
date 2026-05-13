/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_user_management_role`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE set_user_management_role(IN adminIdValue INT, IN roleValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER UPDATE admin_user_management SET role = roleValue WHERE id = adminIdValue`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE set_user_management_role`);
};
