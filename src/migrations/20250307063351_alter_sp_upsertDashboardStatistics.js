/**
 *  add the new matrixValue to the existing value in case of update
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS upsertDashboardStatistics`)
        .then(() => {
            return knex.raw(`
            CREATE PROCEDURE upsertDashboardStatistics(
                IN dateValue DATE,
                IN matrixTypeValue VARCHAR(50),
                IN matrixValue INT
            )
            BEGIN

                DECLARE lastMatrixValue INT;

                -- Get the latest available value (previous day's value)
                SELECT COALESCE(
                    (SELECT value FROM platform_matrix 
                    WHERE matrix_type = matrixTypeValue
                    ORDER BY date DESC LIMIT 1), 0) 
                INTO lastMatrixValue;

                INSERT INTO platform_matrix (date, matrix_type, value) 
                VALUES (dateValue, matrixTypeValue, lastMatrixValue + matrixValue)
                ON DUPLICATE KEY UPDATE value = value + matrixValue;
            END`)
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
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
    });
};