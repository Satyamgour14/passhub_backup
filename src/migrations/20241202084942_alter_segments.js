/**
 * rename to column template -> segment
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
    await knex.schema.alterTable('users_segments', (table) => {
        table.dropForeign('segmentTemplate', 'users_segments_segmenttemplate_foreign');
    });
    await knex.raw('ALTER TABLE `segments` DROP INDEX `template_idx`');
    

    await knex.schema.alterTable("segments", function (table) {
        table.renameColumn('template', 'segment');
    });

    await knex.raw('ALTER TABLE `segments` ADD UNIQUE `segment_idx` (`segment`)');

    await knex.schema.alterTable('users_segments', (table) => {
        table
            .foreign('segmentTemplate')
            .references('segment')
            .inTable('segments')
            .onDelete('CASCADE');
    });

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
    await knex.schema.alterTable('users_segments', (table) => {
        table.dropForeign('segment', 'users_segments_segment_foreign');
    });

    await knex.schema.alterTable("segments", function (table) {
        table.renameColumn('segment', 'template');
    });

    // Revert the unique index back to the original
    await knex.raw('ALTER TABLE `segments` DROP INDEX `segment_idx`');
    await knex.raw('ALTER TABLE `segments` ADD UNIQUE `template_idx` (`template`)');

    await knex.schema.alterTable('users_segments', (table) => {
        table
            .foreign('segmentTemplate')
            .references('template')
            .inTable('segments')
            .onDelete('CASCADE');
    });
};
