/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_user_stripe_id`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE set_user_stripe_id(IN stripeIdValue VARCHAR(50), IN customerIdValue INT, IN userTypeValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update users set stripe_customer_id = stripeIdValue where id = customerIdValue and user_type = userTypeValue`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE set_user_stripe_id`);
};
