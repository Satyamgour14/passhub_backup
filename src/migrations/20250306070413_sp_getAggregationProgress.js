/**
 * fetch platform matrix
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getAggregationProgress`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE getAggregationProgress(
                    IN matrixType VARCHAR(50),
                    IN lastProcessedIdType VARCHAR(50)
                )
                BEGIN
                    SELECT last_processed_id 
                    FROM aggregation_progress 
                    WHERE matrix_type = matrixType AND last_processed_id_type = lastProcessedIdType;
                END`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getAggregationProgress`)
};