/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.alterTable('events', function (table) {
    table.specificType('organization_id', 'bigint(10)').notNullable().comment('FK->organization.id').after('id');
    table.foreign('organization_id').references('id').inTable('organization');
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.table('events', function (table) {
        table.dropForeign(['organization_id']);
        table.dropColumn('organization_id');
      });
};
