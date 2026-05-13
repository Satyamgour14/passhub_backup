/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable("users_tickets", function (table) {
        table.string("qr_code_filename", 550).notNullable().alter();
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.table('users_tickets', function(table) {
        table.string("qr_code_filename", 100).notNullable().alter();
    });
};
