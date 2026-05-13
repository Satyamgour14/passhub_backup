/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_payment_fee`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetch_payment_fee(
                IN gatewayType INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
            SELECT 
            fee_percent, fee_flat, admin_fee_flat
            FROM payment_fee_setting
            WHERE gateway_type = gatewayType;
        `)}
    )
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_payment_fee`)
};
