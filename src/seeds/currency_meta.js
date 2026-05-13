/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function (knex) {
  await knex.raw('SET FOREIGN_KEY_CHECKS = 0');
  // truncate currency meta table 
  await knex('currency_meta').truncate()
  await knex('currency_meta').insert([
    { country_name: 'United States', country_code: 'US', currency_name: 'United States Dollar', currency_code: 'USD', currency_code_am: "ዩኤስዶላር", currency_symbol: '$', currency_symbol_am: '$' },
    { country_name: 'Ethiopia', country_code: 'ET', currency_name: 'Ethiopian Birr', currency_code: 'ETB', currency_code_am: "ኢ.ቲ.ቢ", currency_symbol: 'Birr', currency_symbol_am: 'ብር' }
  ]);
  await knex.raw('SET FOREIGN_KEY_CHECKS = 1');
};
