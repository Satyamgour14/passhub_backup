/**
 * add gatewayName column in payment_fee_setting table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("payment_fee_setting", function (table) {
        table.string('gatewayName', 10).defaultTo(null);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    // rollbake table modification
    return knex.schema.alterTable("payment_fee_setting", function (table) {
        table.dropColumn('gatewayName');
    });
};