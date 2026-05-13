/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .alterTable('events', function (table) {
        })
        .then(() => {
            return knex.raw('ALTER TABLE `events` DROP INDEX `event_name_idx`');
        });
};
/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema
        .alterTable('events', function (table) {
        })
        .then(() => {
            return knex.raw('ALTER TABLE `events` ADD UNIQUE `event_name_idx` (`event_name`)')
        });
};
