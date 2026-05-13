/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_event_tickets`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_event_tickets(IN eventId INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select events_tickets.id as ticket_id, ticket_type, price as ticket_price, booked_quantity as booked_count, quantity - booked_quantity as remaining_count, max_ticket_per_person as ticket_per_person_quantity, events_tickets.description from events_tickets where event_id = eventId`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_event_tickets`)
};