/**
 * Increase the legnth of countryCode and stateCode column 10 to 50
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("events", function (table) {
        table.string('countryCode', 50).alter();
        table.string('stateCode', 50).alter();
    }); 
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    // rollbake table modification
    return knex.schema.alterTable("events", function (table) {
        table.string('countryCode', 10).alter();
        table.string('stateCode', 10).alter();
    });
};