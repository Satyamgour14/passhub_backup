/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("users", function (table) {

        // increase the legnth of email column
        table.string('email', 100).notNullable().comment('unique key').alter();
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.table('users', function (table) {

        // rollback the legnth of email column
        table.string('email', 50).notNullable().comment('unique key').alter();
    });
};
