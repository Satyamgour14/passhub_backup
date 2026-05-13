/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable("users_bookings", function(table) {
        table.specificType("booking_id", "bigint(10) NOT NULL");
        table.specificType("user_id", "bigint(10) NOT NULL").comment('FK->users.id');
        table.foreign("user_id").references("id").inTable("users").onDelete('CASCADE').onUpdate('NO ACTION');
        table.integer('event_id', 10).notNullable().comment('FK->events.id');
        table.foreign('event_id').references('id').inTable('events').onDelete('CASCADE').onUpdate('NO ACTION');
        table.integer('event_ticket_type_id', 10).notNullable().comment('FK->events_tickets.id');
        table.foreign('event_ticket_type_id').references('id').inTable('events_tickets').onDelete('CASCADE').onUpdate('NO ACTION');
        table.integer("total_quantity", 10).notNullable();
        table.float("price_of_ticket", 8,2).defaultTo(0);
        table.specificType('transaction_id', 'bigint(10)').defaultTo(null).comment('FK->users_transactions.id');
        table.foreign("transaction_id").references("id").inTable("users_transactions")
        table.dateTime("booked_at").defaultTo(knex.fn.now());
        table.tinyint("booking_status", 1).defaultTo(0).comment("0:pending, 1:completed");
      })

      .then(() => {
          // Use raw query to add an index on booking_id
          return knex.raw('ALTER TABLE `users_bookings` ADD INDEX `booking_id_idx` (`booking_id`)')
          .then(() => {
              // Use raw query to add a unique index on booking_id and event_ticket_type_id
              return knex.raw('ALTER TABLE `users_bookings` ADD UNIQUE `user_booking_idx` (`booking_id`, `event_ticket_type_id`)')
        });
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable("users_bookings");
};
