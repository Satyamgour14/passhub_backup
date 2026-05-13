/**
 *  Drop upsertDashboardStatistics and create upsertDashboardAggregatedMatrixAndUpdateAggregationId to insert or update platform aggregation progress
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS upsertDashboardStatistics;`)
        .then(() => {
            return knex.raw(`
            CREATE PROCEDURE upsertDashboardAggregatedMatrixAndUpdateAggregationId(
                    IN matrixProcessType VARCHAR(50),
                    IN lastProcessedIdType VARCHAR(50), 
                    IN lastProcessedId BIGINT, 
                    IN updatedAt DATETIME,
                    IN dateValue DATE,
                    IN matrixValue INT,
                    IN matrixTypeValue VARCHAR(50)
                )
                BEGIN
                DECLARE lastMatrixValue INT DEFAULT 0;

                -- Handle errors and rollback on failure
                DECLARE EXIT HANDLER FOR SQLEXCEPTION 
                BEGIN
                    ROLLBACK;
                    SIGNAL SQLSTATE '45000'
                    SET MESSAGE_TEXT = 'AN_ERROR_OCCURRED_DURING_THE_TRANSACTION_BETWEEN_UPSERT_DASHBOARD_AGGREGATED_MATRIX_AND_UPDATE_AGGREGATION_ID';
                END;

                -- Start transaction
                START TRANSACTION;

                -- Insert or update aggregation progress
                INSERT INTO aggregation_progress (matrix_type, last_processed_id_type, last_processed_id, updated_at) 
                VALUES (matrixProcessType, lastProcessedIdType, lastProcessedId, updatedAt)
                ON DUPLICATE KEY UPDATE last_processed_id = lastProcessedId, updated_at = updatedAt;

                -- Get the latest available value (previous day's value)
                SELECT COALESCE(
                    (SELECT value FROM platform_matrix 
                    WHERE matrix_type = matrixTypeValue
                    ORDER BY date DESC LIMIT 1), 0)
                INTO lastMatrixValue;

                -- Insert or update platform matrix
                INSERT INTO platform_matrix (date, matrix_type, value)
                VALUES (dateValue, matrixTypeValue, lastMatrixValue + matrixValue)
                ON DUPLICATE KEY UPDATE value = value + matrixValue;

                -- Commit transaction if successful
                COMMIT;

                END`)
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS upsertDashboardAggregatedMatrixAndUpdateAggregationId`);
};