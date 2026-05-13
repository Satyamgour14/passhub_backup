/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS update_stripe_id`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE update_stripe_id(IN userIdValue INT, IN stripeIdValue VARCHAR(50)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update users set stripe_customer_id = stripeIdValue where id = userIdValue`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_stripe_id`)
};