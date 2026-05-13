/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable("users_queries", function (table) {
    table.specificType("id", "int(10) NOT NULL AUTO_INCREMENT").primary().comment("primary key");
    table.specificType("user_id", "bigint(10) NOT NULL").comment("FK->users.id");
    table.foreign("user_id").references("id").inTable("users").onDelete("CASCADE").onUpdate("NO ACTION");
    table.tinyint("query_type", 1).notNullable().comment("1:support, 2:suggestion, 3:contact us");
    table.string("email", 50).defaultTo(null);
    table.string("title", 50).defaultTo(null).collate('utf8mb4_general_ci');
    table.string("description", 500).defaultTo(null).collate('utf8mb4_general_ci');
    table.dateTime("submit_at").defaultTo(knex.fn.now());
  })
  .then(() => {
    // Use raw query to add an index on query_type
    return knex.raw('ALTER TABLE `users_queries` ADD INDEX `users_queries_idx` (`query_type`)')
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable("users_queries");
};
