/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable("currency_meta", function(table) {
        table.specificType('id', 'int(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.string('country_name', 30);
        table.string('country_code', 5);
        table.string('currency_name', 50);
        table.string('currency_code', 5);
        table.string('currency_symbol', 5);
    });
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function(knex) {
    return knex.schema.dropTable('currency_meta'); // Replaced dropSchema with dropTable to drop the table
  };