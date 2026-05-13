/**
 * Remove the userType parameters
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS is_valid_customer`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE is_valid_customer(
                    IN userIdValue INT
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                SELECT id 
                FROM users 
                WHERE id = userIdValue AND is_deleted = 0 AND status = 1;`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE is_valid_customer`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE is_valid_customer(
                    IN userIdValue INT
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                SELECT * 
                FROM users 
                WHERE id = userIdValue AND is_deleted = 0 AND status = 1;`
            );
        });
};