/**
 * `notificationReadStatus` column move in users table from users_segment
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable("users", function(table) {
        table.json('notificationReadStatus').comment('Stores read notifications as a JSON object').after('bio');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.alterTable("users", function(table) {
        table.dropColumn('notificationReadStatus');
    });
};
