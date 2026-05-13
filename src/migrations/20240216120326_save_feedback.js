/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS save_feedbacks`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE save_feedbacks(
                IN reportedBy INT, 
                IN eventId INT, 
                IN comment VARCHAR(1000),
                IN reportedAt DATETIME,
                OUT return_id INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN

            INSERT INTO events_feedbacks (
                reported_by,
                event_id, 
                comment, 
                reported_at
            ) 
            VALUES (
                reportedBy,
                eventId,
                comment,
                reportedAt
            );

            SET return_id = LAST_INSERT_ID();
        
        END`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE save_feedbacks`)
};
