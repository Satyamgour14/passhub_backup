/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema
    .createTable("events_tickets", function (table) {
      table.specificType('id', 'int(10) NOT NULL AUTO_INCREMENT').primary().comment('primary key');
      table.integer('event_id', 10).notNullable().comment('FK->events.id');
      table.foreign('event_id').references('id').inTable('events').onDelete('CASCADE').onUpdate('NO ACTION');
      table.string('ticket_type', 30).notNullable();
      table.integer('quantity', 10).notNullable();
      table.integer('booked_quantity', 10).defaultTo(0);
      table.integer('max_ticket_per_person', 10).notNullable();
      table.float('price', 8, 2).defaultTo(0);
      table.string('description', 250).collate('utf8mb4_general_ci').notNullable();
      table.tinyint('status', 1).comment('0:not available, 1:available');
      table.dateTime('created_on').defaultTo(knex.fn.now());
      table.dateTime('updated_at').defaultTo(null);
      table.specificType('updated_by', 'bigint(10)').defaultTo(null).comment('FK->users.id');
      table.foreign('updated_by').references('id').inTable('users');
    })
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function(knex) {
    return knex.schema.dropSchema("events_tickets");
  };
  