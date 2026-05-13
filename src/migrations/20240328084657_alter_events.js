/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("events", function (table) {
      table.datetime('ticket_purchase_end_date').notNullable().alter();
    });
};
  
/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('events', function (table) {
        table.date('ticket_purchase_end_date').notNullable().alter();
    });
};  