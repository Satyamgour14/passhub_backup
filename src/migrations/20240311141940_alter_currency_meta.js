/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("currency_meta", function (table) {
        table.string('currency_code_am', 20).after('currency_code');
       });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('currency_meta', function (table) {
        table.dropColumn('currency_code_am');
    });
};
