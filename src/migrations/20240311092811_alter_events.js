/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("events", function (table) {
        table.integer('currency_id', 10).defaultTo(null).comment('FK->currency_meta.id').after('cover_image');
        table.foreign('currency_id').references('id').inTable('currency_meta').onDelete('CASCADE').onUpdate('NO ACTION');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.table('events', function (table) {
        table.dropForeign('currency_id');
        table.dropColumn('currency_id');
    });
};
