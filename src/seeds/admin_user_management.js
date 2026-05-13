/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function(knex) {
  
    await knex.raw('SET FOREIGN_KEY_CHECKS = 0');
    // truncate admin user management table
    await knex('admin_user_management').truncate()
    await knex('admin_user_management').insert([
      {
        unique_record_id: '11d9608f-e72f-4e34-2c16-3d8ffa03a5d1' ,
        name: 'admin',
        email:'admin@passhub.com', 
        role: 2, //full access
        sub_admin_id: 1,
        created_by: 1
      }
    ]);
    await knex.raw('SET FOREIGN_KEY_CHECKS = 1');
  };
  