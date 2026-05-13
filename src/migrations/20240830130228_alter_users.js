/**
 * add the phone_country_code info columns
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .alterTable('users', function (table) {
            // add phone_country_code the new columns
            table.specificType('phone_country_code', 'char(5)').defaultTo(null).after('postal_code');
        });
};
/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('users', function (table) {
            // drop column
            table.dropColumn('phone_country_code');
        });
};
