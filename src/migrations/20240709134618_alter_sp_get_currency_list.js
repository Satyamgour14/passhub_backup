/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_currency_list`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE get_currency_list() 
      NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
      SELECT id, currency_code, currency_code_am, currency_symbol, currency_symbol_am FROM currency_meta;`)
    });
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function(knex) {
      return knex.raw(`DROP PROCEDURE get_currency_list`)
      .then(() => {
        return knex.raw(`CREATE PROCEDURE get_currency_list() 
      NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
      SELECT id, currency_code, currency_code_am, currency_symbol FROM currency_meta;`)
      });
  };
  