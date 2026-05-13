/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('admin_user_management', function(table) {
        table.specificType('id', 'int(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.string('unique_record_id', 50).notNullable();
        table.string('name', 30).notNullable();
        table.string('email', 50).notNullable();
        table.tinyint('role',1).comment('1:fund_release, 2:full_access');
        table.specificType('sub_admin_id', 'int(10) NULL').comment('FK->admin.id');
        table.foreign('sub_admin_id').references('id').inTable('admin').onDelete('CASCADE').onUpdate('NO ACTION');
        table.specificType('created_by', 'int(10) NOT NULL').comment('FK->admin.id');
        table.foreign('created_by').references('id').inTable('admin').onDelete('CASCADE').onUpdate('NO ACTION');
        table.datetime('created_at').notNullable().defaultTo(knex.fn.now());
    });
  };

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable('admin_user_management');
};
