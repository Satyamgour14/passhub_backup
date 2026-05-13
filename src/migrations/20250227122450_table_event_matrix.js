/**
 * store event metrix in event_matrix
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable("event_matrix", function (table) {
        table.date('date').notNullable();
        table.integer('eventId').notNullable().comment('FK->events.id');
        table.foreign('eventId').references('id').inTable('events').onDelete('CASCADE').onUpdate('NO ACTION');
        table.integer('ticketTypeId').notNullable().comment('FK->events_tickets.id');
        table.foreign('ticketTypeId').references('id').inTable('events_tickets').onDelete('CASCADE').onUpdate('NO ACTION');
        table.string('matrixType', 20).notNullable();
        table.string('value', 10).notNullable();
    })
        .then(() => {
            // Use raw query to add a unique index on date, eventId, ticketTypeId and matrixType
            return knex.raw('ALTER TABLE `event_matrix` ADD UNIQUE `unique_event_matrix` (`date`, `eventId`, `ticketTypeId`, `matrixType`)')
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropTable("event_matrix");
};
