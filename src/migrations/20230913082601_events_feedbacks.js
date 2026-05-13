/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable("events_feedbacks", function(table) {
    table.specificType("id", "int(10) NOT NULL AUTO_INCREMENT").primary().comment("primary key");
    table.specificType("reported_by", "bigint(10)").notNullable().comment('FK->users.id');
    table.foreign("reported_by").references("id").inTable("users")    
    table.integer("event_id", 10).notNullable().comment('FK->events.id');
    table.foreign("event_id").references("id").inTable("events");
    table.string('comment', 1000).collate('utf8mb4_general_ci').defaultTo(null);
    table.dateTime("reported_at").defaultTo(knex.fn.now());
    table.tinyint("action_taken", 1).defaultTo(0).comment("0:no, 1:yes");
  })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTable("events_feedbacks");
};
