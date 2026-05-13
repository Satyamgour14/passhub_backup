/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable("users", function (table) {
        table.string('address', 255).collate('utf8mb4_general_ci').defaultTo(null).after("stripe_customer_id");
        table.string('city', 50).collate('utf8mb4_general_ci').defaultTo(null);
        table.string('state', 50).collate('utf8mb4_general_ci').defaultTo(null);
        table.string('state_code', 3).collate('utf8mb4_general_ci').defaultTo(null);
        table.string('country', 50).collate('utf8mb4_general_ci').defaultTo(null);
        table.string('postal_code', 10).collate('utf8mb4_general_ci').defaultTo(null);
    });
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function(knex) {
      return knex.schema.table('users', function(table){
          table.dropColumn("address");
          table.dropColumn("city");
          table.dropColumn("state");
          table.dropColumn("state_code");
          table.dropColumn("country");
          table.dropColumn("postal_code");
      });
  };
  
