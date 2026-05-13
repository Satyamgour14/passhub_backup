/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS change_event_date`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE change_event_date(
                IN startDate DATE, 
                IN endDate DATE, 
                IN whereEventId INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN 
                UPDATE events SET start_date = startDate, end_date = endDate WHERE id = whereEventId; 
            END
        `);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE change_event_date`)
};
