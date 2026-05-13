/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable("events_transactions", function(table) {
    table.specificType('id', 'bigint(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
    table.specificType("user_id", "bigint(10) NOT NULL").comment("FK->users.id");
    table.foreign("user_id").references("id").inTable("users").onDelete("CASCADE").onUpdate("NO ACTION");
    table.tinyint("transaction_type", 1).notNullable().comment("1:fund_received");
    table.specificType("event_id", "int(10)").defaultTo(null).comment("FK->events.id");
    table.foreign("event_id").references("id").inTable("events").onDelete("CASCADE").onUpdate("NO ACTION");
    table.specificType("admin_id", "int(10)").defaultTo(null).comment("FK->admin.id");
    table.foreign("admin_id").references("id").inTable("admin");
    table.float("amount", 8,2).defaultTo(0);
    table.float("processing_fee", 8,2).defaultTo(0);
    table.float("total_amount", 8,2).defaultTo(0);
    table.dateTime("transaction_datetime").defaultTo(knex.fn.now());
    table.tinyint("payment_method", 1).defaultTo(null);
    table.tinyint("payment_status", 1).defaultTo(null).comment("1:success, 2:failed");
    table.string("transation_key", 200).defaultTo(null)
  })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable("events_transactions");
};
