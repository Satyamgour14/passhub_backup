/**
 * insert/update dashboard Statistics
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS upsertAggregationProcessedId`)
        .then(() => {
            return knex.raw(`
            CREATE PROCEDURE upsertAggregationProcessedId(
                IN matrixType VARCHAR(50),
                IN lastProcessedIdType VARCHAR(50), 
                IN lastProcessedId BIGINT, 
                IN updatedAt DATETIME
            )
            BEGIN
                INSERT INTO aggregation_progress (matrix_type, last_processed_id_type, last_processed_id, updated_at) 
                VALUES  (matrixType, lastProcessedIdType, lastProcessedId, updatedAt)
                ON DUPLICATE KEY UPDATE last_processed_id = lastProcessedId, updated_at = updatedAt;
            END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS upsertAggregationProcessedId`)
};