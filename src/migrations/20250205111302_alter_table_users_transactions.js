/**
 * rename otherTaxes column to taxes
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("users_transactions", function (table) {
        table.renameColumn('otherTaxes', 'taxes');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    // rollbake table modification
    return knex.schema.alterTable("users_transactions", function (table) {
        table.renameColumn('taxes', 'otherTaxes');
    });
};