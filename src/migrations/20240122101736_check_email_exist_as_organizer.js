/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS check_email_exist_as_organizer`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE check_email_exist_as_organizer(
            IN userEmail VARCHAR(100)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN

            SELECT id, password, status, is_deleted
            FROM users
            WHERE email = userEmail AND user_type = 2;

        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE check_email_exist_as_organizer`)
};