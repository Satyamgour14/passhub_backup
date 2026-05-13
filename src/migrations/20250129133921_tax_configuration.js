/**
 * creating table tax_configuration
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable("tax_configuration", function (table) {
        table.specificType("id", "int(10) NOT NULL AUTO_INCREMENT").primary().comment("primary key");
        table.string("countryCode", 10).defaultTo(null);
        table.string("stateCode", 10).defaultTo(null);
        table.string("taxType", 20).defaultTo(null);
        table.float('taxPercent', 8, 2).defaultTo(0);
    })
    .then(() => {
        // Unique index on countryCode, stateCode, and taxType
        return knex.raw('ALTER TABLE `tax_configuration` ADD UNIQUE `idx_unique_tax_config` (`countryCode`, `stateCode`, `taxType`)')
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    // drop table tax_configuration
    return knex.schema.dropTable("tax_configuration");
};
