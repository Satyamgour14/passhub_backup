/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.alterTable('organizer_staff_members', function(table) {
    table.string('image_relative_path', 550).defaultTo(null).alter();
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.alterTable('organizer_staff_members', function(table) {
    table.string('image_relative_path', 100).defaultTo(null).alter();
  });
};
