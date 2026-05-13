/**
 * increse size
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("users_transactions", function (table) {
        table.float('serviceFee', 8,2).alter();
        table.float('taxOnServiceFee', 8,2).alter();
        table.float('gatewayProcessingFee', 8,2).alter();
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    // rollbake table modification
    return knex.schema.alterTable("users_transactions", function (table) {
        table.float('serviceFee', 3,2).alter();
        table.float('taxOnServiceFee', 3,2).alter();
        table.float('gatewayProcessingFee', 3,2).alter();
    });
};