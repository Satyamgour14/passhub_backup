/**
 * insert/update organizations aggregatred matrix
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS upsertOrganizationAggregatedMatrix`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE upsertOrganizationAggregatedMatrix(IN jsonData JSON)
                BEGIN
                    DECLARE i INT DEFAULT 0;
                    DECLARE total INT;
                    DECLARE dateValue DATE;
                    DECLARE organizationIdValue INT;
                    DECLARE matrixTypeValue VARCHAR(20);
                    DECLARE matrixValue VARCHAR(10);

                    -- Get total number of records in JSON array
                    SET total = JSON_LENGTH(jsonData);

                    WHILE i < total DO
                        -- Extract values from JSON array
                        SET dateValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].currentDate')));
                        SET organizationIdValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].organizationId')));
                        SET matrixTypeValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].matrixType')));
                        SET matrixValue = JSON_UNQUOTE(JSON_EXTRACT(jsonData, CONCAT('$[', i, '].value')));

                        -- Upsert (Insert or Update if already exists)
                        INSERT INTO organization_matrix (date, organizationId, matrixType, value)
                        VALUES (dateValue, organizationIdValue, matrixTypeValue, matrixValue)
                        ON DUPLICATE KEY UPDATE value = matrixValue;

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
    return knex.raw(`DROP PROCEDURE IF EXISTS upsertOrganizationAggregatedMatrix`)
};