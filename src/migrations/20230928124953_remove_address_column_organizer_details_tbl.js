/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.table('organizer_details', function(table) {
        // Remove the 'address' column
        table.dropColumn('address');
      });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.table('organizer_details', function(table) {
        // If needed, you can define a rollback operation here
        // For example, if you want to add the 'address' column back
        // table.string('address');
      });
};
