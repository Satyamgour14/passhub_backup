/**
 * create countryCode & stateCode column
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("events", function (table) {
        table.string('countryCode', 10).collate('utf8mb4_general_ci').defaultTo(null);
        table.string('stateCode', 10).collate('utf8mb4_general_ci').defaultTo(null);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    // rollbake table modification
    return knex.schema.alterTable("events", function (table) {
        table.dropColumn('countryCode');
        table.dropColumn('stateCode');
    });
};