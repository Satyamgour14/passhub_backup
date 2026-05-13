/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.alterTable("organizer_gallery", function (table) {
    table.string('gallery_image_relative_path', 550).notNullable().alter();
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.alterTable('organizer_gallery', function (table) {
    table.string('gallery_image_relative_path', 100).notNullable().alter();
  });
};
