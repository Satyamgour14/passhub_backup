/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable("admin", function(table) {
        table.specificType('id', 'int(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.string('fullname', 30);
        table.string('email', 100);
        table.string('password', 100);
        table.string('profile_img_relative_path', 100).defaultTo(null);
        table.tinyint('admin_type', 1).defaultTo(1).comment('1:admin, 2:sub-admin');
        table.string('forgot_pass_unique_code', 50).defaultTo(null)
        table.dateTime('created_at').defaultTo(knex.fn.now());
    });
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function(knex) {
    return knex.schema.dropTable('admin'); // Replaced dropSchema with dropTable to drop the table
  };