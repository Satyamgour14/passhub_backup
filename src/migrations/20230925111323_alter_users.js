/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.alterTable("users", function (table) {
    table.decimal('latitude', 11, 8).defaultTo(null);
    table.decimal('longitude', 11, 8).defaultTo(null);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.table('users', function(table){
        table.dropColumn("latitude");
        table.dropColumn("longitude");
    });
};
