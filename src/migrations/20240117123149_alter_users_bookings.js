/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable("users_bookings", function (table) {
        // Add the new column
        table.dateTime('tickets_hold_from').defaultTo(knex.fn.now());
        table.dateTime("booked_at").defaultTo(null).alter();
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.table('users_bookings', function(table) {
        // Drop the column if rolling back the migration
        table.dropColumn('tickets_hold_from');
        table.dateTime("booked_at").defaultTo(knex.fn.now()).alter();
    });
};