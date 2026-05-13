/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable("users_segments", function(table) {
        table.json('notificationReadStatus').comment('Stores read notifications as a JSON object');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.alterTable("users_segments", function(table) {
        table.dropColumn('notificationReadStatus');
    });
};
