/**
 * create processingFeeBreakdown column to store processing fee breakdown
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("users_transactions", function (table) {
        table.json('processingFeeBreakdown').defaultTo(null);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    // rollbake table modification
    return knex.schema.alterTable("users_transactions", function (table) {
        table.dropColumn('processingFeeBreakdown');
    });
};