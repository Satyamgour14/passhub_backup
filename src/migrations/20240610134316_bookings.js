/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable("bookings", function (table) {
        table.specificType("booking_id", "bigint(10) NOT NULL").comment('FK->users_bookings.booking_id');
        table.foreign("booking_id").references("booking_id").inTable("users_bookings").onDelete('CASCADE').onUpdate('NO ACTION');

        table.integer('event_id', 10).notNullable().comment('FK->events.id');
        table.foreign('event_id').references('id').inTable('events').onDelete('CASCADE').onUpdate('NO ACTION');

        table.integer('event_ticket_type_id', 10).notNullable().comment('FK->events_tickets.id');
        table.foreign('event_ticket_type_id').references('id').inTable('events_tickets').onDelete('CASCADE').onUpdate('NO ACTION');

        table.integer("total_quantity", 10).notNullable();
        table.float("price_of_ticket", 8, 2).defaultTo(0);
    })
        .then(() => {
            // Use raw query to add a unique index on booking_id and event_ticket_type_id
            return knex.raw('ALTER TABLE `bookings` ADD UNIQUE `booking_idx` (`booking_id`, `event_ticket_type_id`)')
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropTable("bookings");
};
