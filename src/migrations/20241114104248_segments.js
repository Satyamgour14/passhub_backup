/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable("segments", function(table) {
        table.string('template', 50).notNullable();
        table.dateTime('addedDateTime').defaultTo(knex.fn.now());
    })
    .then(() => {
        return knex.raw('ALTER TABLE `segments` ADD UNIQUE `template_idx` (`template`)')
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable('segments');
};
