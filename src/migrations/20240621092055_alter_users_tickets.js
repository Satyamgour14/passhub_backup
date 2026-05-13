/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable("users_tickets", function (table) {
        table.dropColumn("unique_record_id");
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.alterTable('users_tickets', function(table) {
        table.string("unique_record_id", 50).notNullable().after('id');
    });
};
