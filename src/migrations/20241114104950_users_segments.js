/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable("users_segments", function(table) {
        table.specificType('userId', 'bigint(10) NOT NULL').comment('FK->users.id');
        table.foreign('userId').references('id').inTable('users').onDelete('CASCADE').onUpdate('NO ACTION');
        table.string('segmentTemplate', 50).notNullable().comment('FK->segments->template');
        table.foreign('segmentTemplate').references('template').inTable('segments').onDelete('CASCADE').onUpdate('NO ACTION');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable('users_segments');
};
