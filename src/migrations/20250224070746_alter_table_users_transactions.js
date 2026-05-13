/**
 * drop processingFeeBreakdown column
 * create serviceFee, taxOnServiceFee, gatewayProcessingFee columns
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("users_transactions", function (table) {
        table.dropColumn('processingFeeBreakdown');
        table.float('serviceFee', 3,2).defaultTo(0);
        table.float('taxOnServiceFee', 3,2).defaultTo(0);
        table.float('gatewayProcessingFee', 3,2).defaultTo(0);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
*/
exports.down = function (knex) {
    // rollbake table modification
    return knex.schema.alterTable("users_transactions", function (table) {
        table.json('processingFeeBreakdown').defaultTo(null);
        table.dropColumn('serviceFee');
        table.dropColumn('taxOnServiceFee');
        table.dropColumn('gatewayProcessingFee');
    });
};