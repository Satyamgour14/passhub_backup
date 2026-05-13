/**
 * update last processed date
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS upsertEventAggregationAndUpdateAggregationId`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE upsertEventAggregationAndUpdateAggregationId(
                IN jsonData JSON,
                IN matrixProcessType VARCHAR(50),
                IN lastProcessedIdType VARCHAR(50), 
                IN lastProcessedId BIGINT, 
                IN updatedAt DATETIME
            )
            BEGIN
                DECLARE i INT DEFAULT 0;
                DECLARE total INT;
                DECLARE eventIdValue INT;
                DECLARE ticketTypeIdValue INT;
                DECLARE matrixTypeValue VARCHAR(50);
                DECLARE matrixValue VARCHAR(20);
                DECLARE dateValue DATE;
                DECLARE lastMatrixValue INT;

                -- Error Handling
                DECLARE EXIT HANDLER FOR SQLEXCEPTION 
                BEGIN
                    ROLLBACK;
                    SIGNAL SQLSTATE '45000'
                    SET MESSAGE_TEXT = 'AN_ERROR_OCCURRED_DURING_THE_TRANSACTION_IN_UPSERT_EVENT_AGGREGATION_AND_PROCESSED_ID';
                END;

                -- Start Transaction
                START TRANSACTION;

                    -- Get total number of records in JSON array
                    SET total = JSON_LENGTH(jsonData);

                    WHILE i < total DO

                        -- Extract values from JSON array
                        SET eventIdValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].eventId')));
                        SET ticketTypeIdValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].ticketTypeId')));
                        SET matrixTypeValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].matrixType')));
                        SET matrixValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].value')));
                        SET dateValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].currentDate')));

                        -- Get the last recorded value
                        SELECT COALESCE(
                            (SELECT value FROM event_matrix 
                            WHERE eventId = eventIdValue AND ticketTypeId = ticketTypeIdValue AND matrixType = matrixTypeValue 
                            ORDER BY date DESC LIMIT 1),0) 
                        INTO lastMatrixValue;

                        -- Insert or Update event_matrix
                        INSERT INTO event_matrix (date, eventId, ticketTypeId, matrixType, value)
                        VALUES (dateValue, eventIdValue, ticketTypeIdValue, matrixTypeValue, lastMatrixValue + matrixValue)
            			ON DUPLICATE KEY UPDATE value = value + matrixValue;

                        -- Increment loop counter
                        SET i = i + 1;
                    END WHILE;

                    -- Insert or Update aggregation_progress
                    INSERT INTO aggregation_progress (matrix_type, last_processed_id_type, last_processed_id, updated_at) 
                    VALUES  (matrixProcessType, lastProcessedIdType, lastProcessedId, updatedAt)
                    ON DUPLICATE KEY UPDATE last_processed_id = lastProcessedId, updated_at = updatedAt;

                -- Commit Transaction
                COMMIT;

            END`)
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS upsertEventAggregationAndUpdateAggregationId`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE upsertEventAggregationAndUpdateAggregationId(
        IN jsonData JSON,
        IN matrixProcessType VARCHAR(50),
        IN lastProcessedIdType VARCHAR(50), 
        IN lastProcessedId BIGINT, 
        IN updatedAt DATETIME
    )
    BEGIN
        DECLARE i INT DEFAULT 0;
        DECLARE total INT;
        DECLARE eventIdValue INT;
        DECLARE ticketTypeIdValue INT;
        DECLARE matrixTypeValue VARCHAR(50);
        DECLARE matrixValue VARCHAR(20);
        DECLARE dateValue DATE;
        DECLARE lastMatrixValue INT;

        -- Error Handling
        DECLARE EXIT HANDLER FOR SQLEXCEPTION 
        BEGIN
            ROLLBACK;
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'AN_ERROR_OCCURRED_DURING_THE_TRANSACTION_IN_UPSERT_EVENT_AGGREGATION_AND_PROCESSED_ID';
        END;

        -- Start Transaction
        START TRANSACTION;

            -- Get total number of records in JSON array
            SET total = JSON_LENGTH(jsonData);

            WHILE i < total DO

                -- Extract values from JSON array
                SET eventIdValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].eventId')));
                SET ticketTypeIdValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].ticketTypeId')));
                SET matrixTypeValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].matrixType')));
                SET matrixValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].value')));
                SET dateValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].currentDate')));

                -- Get the last recorded value
                SELECT COALESCE(
                    (SELECT value FROM event_matrix 
                    WHERE eventId = eventIdValue AND ticketTypeId = ticketTypeIdValue AND matrixType = matrixTypeValue 
                    ORDER BY date DESC LIMIT 1),0) 
                INTO lastMatrixValue;

                -- Insert or Update event_matrix
                INSERT INTO event_matrix (date, eventId, ticketTypeId, matrixType, value)
                VALUES (dateValue, eventIdValue, ticketTypeIdValue, matrixTypeValue, CASE WHEN matrixTypeValue = 'total_sold' THEN matrixValue ELSE lastMatrixValue + matrixValue END)
                ON DUPLICATE KEY UPDATE 
                    value = CASE 
                        WHEN matrixTypeValue = 'total_sold' THEN matrixValue 
                        ELSE value + matrixValue
                    END;

                -- Increment loop counter
                SET i = i + 1;
            END WHILE;

            -- Insert or Update aggregation_progress
            INSERT INTO aggregation_progress (matrix_type, last_processed_id_type, last_processed_id, updated_at) 
            VALUES  (matrixProcessType, lastProcessedIdType, lastProcessedId, updatedAt)
            ON DUPLICATE KEY UPDATE last_processed_id = lastProcessedId, updated_at = updatedAt;

        -- Commit Transaction
        COMMIT;

    END`)
        })
};