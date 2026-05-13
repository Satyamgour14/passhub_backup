/**
 * fetch adminFeePercent column.
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_payment_fee`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetch_payment_fee(
                IN whereGatewayType INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
            SELECT 
                domesticFeePercent, 
                domesticFeeFlat, 
                internationalFeePercent, 
                internationalFeeFlat, 
                adminFeeFlat,
                adminFeePercent
            FROM payment_fee_setting
            WHERE gatewayType = whereGatewayType;
        `)}
    )
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_payment_fee`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetch_payment_fee(
                IN whereGatewayType INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
            SELECT 
                domesticFeePercent, 
                domesticFeeFlat, 
                internationalFeePercent, 
                internationalFeeFlat, 
                adminFeeFlat
            FROM payment_fee_setting
            WHERE gatewayType = whereGatewayType;
        `)}
    )
};
