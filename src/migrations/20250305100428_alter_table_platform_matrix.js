/**
 * Make unique index of date and matrix_type column
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable("platform_matrix", function (table) {
        table.unique(["date", "matrix_type"], { indexName: "unique_platform_matrix" });
    });
};

/**
 * Remove unique index from date and matrix_type columns
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.alterTable("platform_matrix", function (table) {
        table.dropUnique(["date", "matrix_type"], "unique_platform_matrix");
    });
};
