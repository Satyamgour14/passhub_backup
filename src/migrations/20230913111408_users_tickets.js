/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable("users_tickets", function (table) {
    table.specificType("id", "bigint(10) NOT NULL AUTO_INCREMENT").primary().comment("primary key");
    table.string("unique_record_id", 50).notNullable();
    table.specificType("booked_by", "bigint(10)").notNullable().comment("FK->users.id");
    table.foreign("booked_by").references("id").inTable("users").onDelete('CASCADE').onUpdate('NO ACTION');
    table.specificType("booking_id", "bigint(10)").notNullable().comment("FK->users_bookings.booking_id");
    table.foreign("booking_id").references("booking_id").inTable("users_bookings").onDelete('CASCADE').onUpdate('NO ACTION');
    table.tinyint("is_shared", 1).defaultTo(0).comment("0:no, 1:yes");
    table.string("shared_to_email", 50).defaultTo(null);
    table.string("qr_code_filename", 100).notNullable();
    table.dateTime("shared_at").defaultTo(null);
    table.tinyint("is_scanned").defaultTo(null).comment("0:no, 1:yes");
    table.dateTime("scanned_at").defaultTo(null);
    table.specificType("event_id", "int(10)").notNullable().comment("FK->events.id");
    table.foreign("event_id").references("id").inTable("events").onDelete('CASCADE').onUpdate('NO ACTION');
    table.integer("event_ticket_type_id").notNullable().comment("FK->events_tickets.id");
    table.foreign("event_ticket_type_id").references("id").inTable("events_tickets").onDelete('CASCADE').onUpdate('NO ACTION');
  })
  .then(()=>{
    // Use raw query to add an index on unique_record_id
    return knex.raw('ALTER TABLE `users_tickets` ADD INDEX `unique_record_id_idx` (`unique_record_id`)')
    .then(()=>{
        // Use raw query to add an index on is_scanned
        return knex.raw('ALTER TABLE `users_tickets` ADD INDEX `is_scanned_idx` (`is_scanned`)');
      })
  });

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable("users_tickets");
};
