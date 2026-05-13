/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable("admin", function (table) {
        table.string('profile_img_relative_path', 550).defaultTo(null).alter();
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.table('admin', function(table) {
        table.string('profile_img_relative_path', 550).defaultTo(null).alter();
    });
};