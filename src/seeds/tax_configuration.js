/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function (knex) {
  await knex.raw('SET FOREIGN_KEY_CHECKS = 0');
  // truncate tax configuration table 
  await knex('tax_configuration').truncate()
  await knex('tax_configuration').insert([
    { countryCode: 'ET', stateCode: 'DEFAULT', taxType: 'vat', taxPercent: 15 },
    { countryCode: 'US', stateCode: 'DEFAULT', taxType: 'sales', taxPercent: 0 },
    { countryCode: 'US', stateCode: 'AL', taxType: 'sales', taxPercent: 4.00 },
    { countryCode: 'US', stateCode: 'AK', taxType: 'sales', taxPercent: 0.00 },
    { countryCode: 'US', stateCode: 'AZ', taxType: 'sales', taxPercent: 5.60 },
    { countryCode: 'US', stateCode: 'AR', taxType: 'sales', taxPercent: 6.50 },
    { countryCode: 'US', stateCode: 'CA', taxType: 'sales', taxPercent: 7.25 },
    { countryCode: 'US', stateCode: 'CO', taxType: 'sales', taxPercent: 2.90 },
    { countryCode: 'US', stateCode: 'CT', taxType: 'sales', taxPercent: 6.35 },
    { countryCode: 'US', stateCode: 'DE', taxType: 'sales', taxPercent: 0.00 },
    { countryCode: 'US', stateCode: 'FL', taxType: 'sales', taxPercent: 6.00 },
    { countryCode: 'US', stateCode: 'GA', taxType: 'sales', taxPercent: 4.00 },
    { countryCode: 'US', stateCode: 'HI', taxType: 'sales', taxPercent: 4.00 },
    { countryCode: 'US', stateCode: 'ID', taxType: 'sales', taxPercent: 6.00 },
    { countryCode: 'US', stateCode: 'IL', taxType: 'sales', taxPercent: 6.25 },
    { countryCode: 'US', stateCode: 'IN', taxType: 'sales', taxPercent: 7.00 },
    { countryCode: 'US', stateCode: 'IA', taxType: 'sales', taxPercent: 6.00 },
    { countryCode: 'US', stateCode: 'KS', taxType: 'sales', taxPercent: 6.50 },
    { countryCode: 'US', stateCode: 'KY', taxType: 'sales', taxPercent: 6.00 },
    { countryCode: 'US', stateCode: 'LA', taxType: 'sales', taxPercent: 4.45 },
    { countryCode: 'US', stateCode: 'ME', taxType: 'sales', taxPercent: 5.50 },
    { countryCode: 'US', stateCode: 'MD', taxType: 'sales', taxPercent: 6.00 },
    { countryCode: 'US', stateCode: 'MA', taxType: 'sales', taxPercent: 6.25 },
    { countryCode: 'US', stateCode: 'MI', taxType: 'sales', taxPercent: 6.00 },
    { countryCode: 'US', stateCode: 'MN', taxType: 'sales', taxPercent: 6.875 },
    { countryCode: 'US', stateCode: 'MS', taxType: 'sales', taxPercent: 7.00 },
    { countryCode: 'US', stateCode: 'MO', taxType: 'sales', taxPercent: 4.225 },
    { countryCode: 'US', stateCode: 'MT', taxType: 'sales', taxPercent: 0.00 },
    { countryCode: 'US', stateCode: 'NE', taxType: 'sales', taxPercent: 5.50 },
    { countryCode: 'US', stateCode: 'NV', taxType: 'sales', taxPercent: 6.85 },
    { countryCode: 'US', stateCode: 'NH', taxType: 'sales', taxPercent: 0.00 },
    { countryCode: 'US', stateCode: 'NJ', taxType: 'sales', taxPercent: 6.625 },
    { countryCode: 'US', stateCode: 'NM', taxType: 'sales', taxPercent: 4.875 },
    { countryCode: 'US', stateCode: 'NY', taxType: 'sales', taxPercent: 4.00 },
    { countryCode: 'US', stateCode: 'NC', taxType: 'sales', taxPercent: 4.75 },
    { countryCode: 'US', stateCode: 'ND', taxType: 'sales', taxPercent: 5.00 },
    { countryCode: 'US', stateCode: 'OH', taxType: 'sales', taxPercent: 5.75 },
    { countryCode: 'US', stateCode: 'OK', taxType: 'sales', taxPercent: 4.50 },
    { countryCode: 'US', stateCode: 'OR', taxType: 'sales', taxPercent: 0.00 },
    { countryCode: 'US', stateCode: 'PA', taxType: 'sales', taxPercent: 6.00 },
    { countryCode: 'US', stateCode: 'RI', taxType: 'sales', taxPercent: 7.00 },
    { countryCode: 'US', stateCode: 'SC', taxType: 'sales', taxPercent: 6.00 },
    { countryCode: 'US', stateCode: 'SD', taxType: 'sales', taxPercent: 4.50 },
    { countryCode: 'US', stateCode: 'TN', taxType: 'sales', taxPercent: 7.00 },
    { countryCode: 'US', stateCode: 'TX', taxType: 'sales', taxPercent: 6.25 },
    { countryCode: 'US', stateCode: 'UT', taxType: 'sales', taxPercent: 4.85 },
    { countryCode: 'US', stateCode: 'VT', taxType: 'sales', taxPercent: 6.00 },
    { countryCode: 'US', stateCode: 'VA', taxType: 'sales', taxPercent: 4.30 },
    { countryCode: 'US', stateCode: 'WA', taxType: 'sales', taxPercent: 6.50 },
    { countryCode: 'US', stateCode: 'WV', taxType: 'sales', taxPercent: 6.00 },
    { countryCode: 'US', stateCode: 'WI', taxType: 'sales', taxPercent: 5.00 },
    { countryCode: 'US', stateCode: 'WY', taxType: 'sales', taxPercent: 4.00 },
  ]);
  await knex.raw('SET FOREIGN_KEY_CHECKS = 1');
};