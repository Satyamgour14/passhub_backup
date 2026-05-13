/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.alterTable('events', function (table) {
    table.string('cover_image', 550).collate('utf8mb4_general_ci').notNullable().alter();
  })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.alterTable('events', function (table) {
    table.string('cover_image', 100).collate('utf8mb4_general_ci').notNullable().alter();
  })
};
