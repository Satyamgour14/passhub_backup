/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("currency_meta", function (table) {
        table.string('currency_symbol_am', 5).after('currency_symbol');
       });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('currency_meta', function (table) {
        table.dropColumn('currency_symbol_am');
    });
};
