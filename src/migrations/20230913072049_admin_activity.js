/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable("admin_activity", function(table) {
    table.specificType("id", "int(10) NOT NULL AUTO_INCREMENT").primary().comment("primary key");
    table.specificType('admin_user_id', 'int(10) NOT NULL').comment('FK->admin.id');
    table.foreign('admin_user_id').references('id').inTable('admin').onDelete('CASCADE').onUpdate('NO ACTION');
    table.string("object_type", 20).notNullable();
    table.integer("object_id", 10).notNullable();
    table.string("activity_type", 20).notNullable();
    table.dateTime('created_at').defaultTo(knex.fn.now());
  })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable("admin_activity");
};
