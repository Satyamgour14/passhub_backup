/**
 * fetch event and tickets details for aggregation matrix
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getEventsAggregationDetails`)
        .then(() => {
            return knex.raw(`
            CREATE PROCEDURE getEventsAggregationDetails() 
            BEGIN
                SELECT 
                    ev.id AS event_id,
                    et.id AS ticket_id,
                    et.booked_quantity AS total_sold,
                    (et.price * et.booked_quantity) AS sold_amount
                FROM events ev
                LEFT JOIN events_tickets et ON et.event_id = ev.id;
            END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getEventsAggregationDetails`);
};