/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.alterTable("users", function (table) {
    // Add the new columns
    table.specificType('organization_id', 'bigint(10)').defaultTo(null).comment('FK->organization.id').after('user_type');
    table.foreign('organization_id').references('id').inTable('organization');
    table.tinyint('is_default_user', 1).defaultTo('0').comment("1:yes, 0:no").after('organization_id');
    
    // modified address column
    table.string('address', 300).collate('utf8mb4_general_ci').defaultTo(null).after("stripe_customer_id").alter();


    // Drop the 'preferred_language' column
    table.dropColumn("preferred_language");
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.table('users', function (table) {
    // Drop the newly added columns
    table.dropForeign(['organization_id']);
    table.dropColumn('organization_id');
    table.dropColumn("is_default_user");

    // rollback address column modification
    table.string('address', 255).collate('utf8mb4_general_ci').defaultTo(null).after("stripe_customer_id").alter();

    // Recreate the 'preferred_language' column if needed
    table.string('preferred_language', 10).defaultTo(null);

  });
};
