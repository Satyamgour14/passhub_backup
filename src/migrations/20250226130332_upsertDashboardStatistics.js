/**
 * insert/update dashboard Statistics
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS upsertDashboardStatistics`)
        .then(() => {
            return knex.raw(`
            CREATE PROCEDURE upsertDashboardStatistics(
                IN dateValue DATE,
                IN matrixTypeValue VARCHAR(20),
                IN matrixValue INT
            )
            BEGIN
                INSERT INTO platform_matrix (date, matrix_type, value) 
                VALUES (dateValue, matrixTypeValue, matrixValue)
                ON DUPLICATE KEY UPDATE value = matrixValue;
            END`)
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS upsertDashboardStatistics`)
};