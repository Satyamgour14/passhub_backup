/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable("users_segments", function(table) {
        table.tinyint('appType', 1).notNullable().comment('1:customer, 2:organizer, 3:scanner').after('userId');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.alterTable("users_segments", function(table) {
        table.dropColumn('appType');
    });
};
