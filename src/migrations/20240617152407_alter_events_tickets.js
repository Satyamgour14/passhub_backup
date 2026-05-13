/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema
    .alterTable("events_tickets", function (table) {
        table.integer('hold_quantity', 10).defaultTo(0).comment('total hold tickets').after('booked_quantity');
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema
    .alterTable("events_tickets", function (table) {
        table.dropColumn('hold_quantity');
    })
};
