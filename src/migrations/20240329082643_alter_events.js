/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("events", function (table) {
        table.dropColumn('ticket_purchase_end_date');
    });
};
  
/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('events', function (table) {
        // Recreate the dropped column in the down migration, if necessary
        table.datetime('ticket_purchase_end_date').notNullable().alter();
    });
};