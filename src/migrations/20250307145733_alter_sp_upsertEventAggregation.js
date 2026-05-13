/**
 * insert/update dashboard Statistics
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS upsertEventAggregation`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE upsertEventAggregation(IN jsonData JSON)
                BEGIN
                    DECLARE i INT DEFAULT 0;
                    DECLARE total INT;
                    DECLARE eventIdValue INT;
                    DECLARE ticketTypeIdValue INT;
                    DECLARE matrixTypeValue VARCHAR(50);
                    DECLARE matrixValue VARCHAR(20);
                    DECLARE dateValue DATE;
                    DECLARE lastMatrixValue INT;

                    -- Get total number of records in JSON array
                    SET total = JSON_LENGTH(jsonData);

                    WHILE i < total DO

                        -- Extract values from JSON array
                        SET eventIdValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].eventId')));
                        SET ticketTypeIdValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].ticketTypeId')));
                        SET matrixTypeValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].matrixType')));
                        SET matrixValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].value')));
                        SET dateValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].currentDate')));

                        SELECT COALESCE(
                            (SELECT value FROM event_matrix 
                            WHERE eventId = eventIdValue AND ticketTypeId = ticketTypeIdValue AND matrixType = matrixTypeValue 
                            ORDER BY date DESC LIMIT 1),0) 
                        INTO lastMatrixValue;

                        -- Upsert (Insert or Update if already exists)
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
                END`)
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS upsertEventAggregation`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE upsertEventAggregation(IN jsonData JSON)
            BEGIN
                DECLARE i INT DEFAULT 0;
                DECLARE total INT;
                DECLARE eventIdValue INT;
                DECLARE ticketTypeIdValue INT;
                DECLARE matrixTypeValue VARCHAR(20);
                DECLARE matrixValue VARCHAR(10);
                DECLARE dateValue DATE;

                -- Get total number of records in JSON array
                SET total = JSON_LENGTH(jsonData);

                WHILE i < total DO
                    -- Extract values from JSON array
                    SET eventIdValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].eventId')));
                    SET ticketTypeIdValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].ticketTypeId')));
                    SET matrixTypeValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].matrixType')));
                    SET matrixValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].value')));
                    SET dateValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].currentDate')));

                    -- Upsert (Insert or Update if already exists)
                    INSERT INTO event_matrix (date, eventId, ticketTypeId, matrixType, value)
                    VALUES (dateValue, eventIdValue, ticketTypeIdValue, matrixTypeValue, matrixValue)
                    ON DUPLICATE KEY UPDATE value = matrixValue;

                    -- Increment loop counter
                    SET i = i + 1;
                END WHILE;
            END`)
    })
};