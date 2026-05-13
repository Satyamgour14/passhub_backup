/**
 * increase the length of state_code 3 to 50
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("users", function (table) {

        // increase the legnth of state_code column
        table.string('state_code', 50).collate('utf8mb4_general_ci').defaultTo(null).alter();
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.table('users', function (table) {

        // rollback the legnth of state_code column
        table.string('state_code', 3).collate('utf8mb4_general_ci').defaultTo(null).alter();
    });
};
