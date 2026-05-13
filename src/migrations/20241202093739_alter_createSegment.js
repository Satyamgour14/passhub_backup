/**
 * modify due to rename segmentTemplate column
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS createSegment`)
    .then(() => {
        return knex.raw(`
        CREATE PROCEDURE createSegment(
            IN segmentName VARCHAR(50), 
            IN addedDateTime DATETIME
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

        BEGIN
            INSERT INTO segments(segment, addedDateTime)
            VALUES (segmentName, addedDateTime);
        END;`)
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE createSegment`)
    .then(() => {
        return knex.raw(`
        CREATE PROCEDURE createSegment(
            IN templateName VARCHAR(50), 
            IN addedDateTime DATETIME
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

        BEGIN
            INSERT INTO segments(template, addedDateTime)
            VALUES (templateName, addedDateTime);
        END;`)
    })
};
