/**
 * create otherTaxes column to store other taxes
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("users_transactions", function (table) {
        table.json('otherTaxes').defaultTo(null).after('processing_fee');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    // rollbake table modification
    return knex.schema.alterTable("users_transactions", function (table) {
        table.dropColumn('otherTaxes');
    });
};