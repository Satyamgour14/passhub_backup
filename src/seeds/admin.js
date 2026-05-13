/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function(knex) {
  
  await knex.raw('SET FOREIGN_KEY_CHECKS = 0');
  // truncate admin table
  await knex('admin').truncate()
  await knex('admin').insert([
    {fullname: 'admin', email:'admin@passhub.com', password: process.env.ADMIN_DEFAULT_PASSWORD},
  ]);
  await knex.raw('SET FOREIGN_KEY_CHECKS = 1');
};
