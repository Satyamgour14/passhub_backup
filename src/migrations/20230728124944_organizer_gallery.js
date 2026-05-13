/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema
    .createTable('organizer_gallery', function (table) {
        table.specificType('id', 'bigint(10) NOT NULL AUTO_INCREMENT').primary().comment('primary key');
        table.specificType('organizer_id', 'bigint(10) NOT NULL').comment('FK->users.id');
        table.foreign('organizer_id').references('id').inTable('users').onDelete('CASCADE').onUpdate('NO ACTION');
        table.string('gallery_image_relative_path', 100).notNullable();
        table.dateTime('uploaded_at').defaultTo(knex.fn.now());
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropSchema('organizer_gallery');
};
