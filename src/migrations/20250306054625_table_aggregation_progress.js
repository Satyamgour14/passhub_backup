/**
 * store last aggregated IDs in aggregation_progress table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable("aggregation_progress", function (table) {
        table.specificType('id', 'int(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.string('matrix_type', 50).notNullable();
        table.string('last_processed_id_type', 50).notNullable();
        table.specificType('last_processed_id', 'bigint(10) NOT NULL');
        table.dateTime('updated_at').notNullable();
    })
    .then(() => {
        // Use raw query to add a unique index on matrix_type and last_processed_id_type
        return knex.raw('ALTER TABLE `aggregation_progress` ADD UNIQUE `unique_aggregation_progress_matrix_type` (`matrix_type`, `last_processed_id_type`)')
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
   return knex.schema.dropTable("aggregation_progress");
};
