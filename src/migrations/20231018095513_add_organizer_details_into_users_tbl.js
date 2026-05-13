/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.alterTable('users', function (table) {
    table.specificType('phone_dial_code', 'char(5)').defaultTo(null);
    table.string('phone_number', 20).defaultTo(null);
    table.string('bio', 1000).collate('utf8mb4_general_ci').nullable().defaultTo(null);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.table('users', function (table) {
    table.dropColumn('phone_dial_code');
    table.dropColumn('phone_number');
    table.dropColumn('bio');
  });
};
