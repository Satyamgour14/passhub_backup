/**
 * add column app_type and language
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable("app_static_page_content", function(table) {
        table.tinyint('app_type', 1).defaultTo('1').comment("1:customer, 2:organizer, 3:scanner").after('page_type');
        table.string('language', 20).notNullable().defaultTo("en").comment('en:english, am:amharic').after('app_type');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.alterTable("app_static_page_content", function(table) {
        table.dropColumn('app_type');
        table.dropColumn('language');
    });
};
