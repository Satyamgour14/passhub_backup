/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema
    .renameTable('organizer_details', 'organization')
    .alterTable('organization', function (table) {
      table.dropColumn('phone_dial_code');
      table.dropColumn('phone_number');
      table.dropColumn('bio');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema
    .renameTable('organization', 'organizer_details')
    .alterTable('organizer_details', function (table) {
      table.string('phone_dial_code');
      table.string('phone_number');
      table.string('bio');
    });
};
