/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable("events_tickets", function (table) {
        table.tinyint('status', 1).defaultTo(1).comment('0:not available, 1:available').alter();
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.table('events_tickets', function(table) {
        table.tinyint('status', 1).comment('0:not available, 1:available').alter();
    });
};
