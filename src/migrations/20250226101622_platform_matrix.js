/**
 * store dashboard matrix in platform_matrix table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable("platform_matrix", function (table) {
        table.date('date').notNullable();
        table.string('matrix_type', 20).notNullable();
        table.string('value', 10).notNullable();
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
   return knex.schema.dropTable("platform_matrix");
};
