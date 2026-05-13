/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS delete_invited_user_management`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE delete_invited_user_management(IN insertedId INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER DELETE FROM admin_user_management WHERE id = insertedId`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE delete_invited_user_management`)
};
