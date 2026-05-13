/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable("users_tickets", function (table) {
        table.tinyint("is_scanned").defaultTo(0).comment("0:no, 1:yes").alter();
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.table('users_tickets', function(table) {
        table.tinyint("is_scanned").defaultTo(null).comment("0:no, 1:yes").alter();
    });
};
