/**
 * Drop upsertOrganizationAggregatedMatrix and create upsertOrganizationAggregatedMatrixAndUpdateAggregationId to insert or update organization aggregation progress
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS upsertOrganizationAggregatedMatrix`)
        .then(() => {
            return knex.raw(`
            CREATE PROCEDURE upsertOrganizationAggregatedMatrixAndUpdateAggregationId(
                IN organizersJsonData JSON,
                IN jsonProgressData JSON
            )
            BEGIN
                -- Declare variables for organization matrix
                DECLARE i INT DEFAULT 0;
                DECLARE totalOrganizers INT;
                DECLARE dateValue DATE;
                DECLARE organizationIdValue INT;
                DECLARE matrixTypeValue VARCHAR(20);
                DECLARE matrixValue VARCHAR(10);
                DECLARE lastMatrixValue INT;

                -- declare variables for aggregation progress
                DECLARE j INT DEFAULT 0;
                DECLARE progressTotal INT;
                DECLARE progressMatrixType VARCHAR(50);
                DECLARE lastProcessedIdType VARCHAR(50);
                DECLARE lastProcessedId BIGINT;
                DECLARE updatedAt DATETIME;

                -- Error Handling
                DECLARE EXIT HANDLER FOR SQLEXCEPTION 
                BEGIN
                    ROLLBACK;
                    SIGNAL SQLSTATE '45000'
                    SET MESSAGE_TEXT = 'AN_ERROR_OCCURRED_DURING_THE_TRANSACTION_IN_UPSERT_ORGANIZATION_AGGREGATION_AND_PROCESSED_ID';
                END;

                -- Start transaction
                START TRANSACTION;

                -- Get total number of records in JSON array
                SET totalOrganizers = JSON_LENGTH(organizersJsonData);

                WHILE i < totalOrganizers DO
                    -- Extract values from JSON array
                    SET dateValue = JSON_UNQUOTE(JSON_EXTRACT(organizersJsonData, CONCAT('$[', i, '].currentDate')));
                    SET organizationIdValue = JSON_UNQUOTE(JSON_EXTRACT(organizersJsonData, CONCAT('$[', i, '].organizationId')));
                    SET matrixTypeValue = JSON_UNQUOTE(JSON_EXTRACT(organizersJsonData, CONCAT('$[', i, '].matrixType')));
                    SET matrixValue = JSON_UNQUOTE(JSON_EXTRACT(organizersJsonData, CONCAT('$[', i, '].value')));

                    -- Select last matrix value 
                    SELECT COALESCE(
                        (SELECT value FROM organization_matrix 
                        WHERE organizationId = organizationIdValue AND matrixType = matrixTypeValue 
                        ORDER BY date DESC LIMIT 1), 0)
                    INTO lastMatrixValue;

                    -- Upsert (Insert or Update if already exists)
                    INSERT INTO organization_matrix (date, organizationId, matrixType, value)
                    VALUES (dateValue, organizationIdValue, matrixTypeValue, CASE WHEN matrixTypeValue = 'favorite_count' THEN matrixValue ELSE matrixValue + lastMatrixValue END)
                    
                    ON DUPLICATE KEY UPDATE 
                        value = CASE 
                            WHEN matrixTypeValue = 'favorite_count' THEN matrixValue 
                            ELSE value + matrixValue
                            END;

                    -- Increment loop counter
                    SET i = i + 1;
                END WHILE;


                -- Update aggregation progress
                SET progressTotal = JSON_LENGTH(jsonProgressData);

                WHILE j < progressTotal DO
                    -- Extract values for aggregation progress
                    SET progressMatrixType = JSON_UNQUOTE(JSON_EXTRACT(jsonProgressData, CONCAT('$[', j, '].matrixProcessType')));
                    SET lastProcessedIdType = JSON_UNQUOTE(JSON_EXTRACT(jsonProgressData, CONCAT('$[', j, '].processedIdType')));
                    SET lastProcessedId = JSON_UNQUOTE(JSON_EXTRACT(jsonProgressData, CONCAT('$[', j, '].processedId')));
                    SET updatedAt = JSON_UNQUOTE(JSON_EXTRACT(jsonProgressData, CONCAT('$[', j, '].currentDateTime')));

                    INSERT INTO aggregation_progress (matrix_type, last_processed_id_type, last_processed_id, updated_at) 
                    VALUES  (progressMatrixType, lastProcessedIdType, lastProcessedId, updatedAt)
                    ON DUPLICATE KEY UPDATE last_processed_id = lastProcessedId, updated_at = updatedAt;

                    -- Increment loop counter
                    SET j = j + 1;
                END WHILE;

                -- Commit Transaction
                COMMIT;
            END;
`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS upsertOrganizationAggregatedMatrixAndUpdateAggregationId`)
};