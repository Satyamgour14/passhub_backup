/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('events', function (table) {
            table.string('address', 300).collate('utf8mb4_general_ci').notNullable().alter();
        });
};
/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('events', function (table) {
            table.string('address', 255).collate('utf8mb4_general_ci').notNullable().alter();
        });
};
