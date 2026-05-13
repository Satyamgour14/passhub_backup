/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_customer_current_status`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_customer_current_status(IN customerIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT id, status FROM users WHERE id = customerIdValue AND user_type = 1 AND is_default_user = 0 AND is_deleted = 0 limit 1`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE fetch_customer_current_status`);
};
