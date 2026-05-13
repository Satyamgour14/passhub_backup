/**
 * add field to fetch remaning count including hold quantity for scanner app
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_organizer_event_tickets`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_organizer_event_tickets(
            IN eventID INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN 
        SELECT 
            id, 
            ticket_type, 
            quantity, 
            max_ticket_per_person AS ticket_per_person_quantity, 
            description, 
            price AS ticket_price, 
            status, 
            booked_quantity AS booked_count,
            quantity - booked_quantity AS remaining_count,
            quantity - (booked_quantity + hold_quantity) AS remaining_count_including_hold_tickets
        FROM events_tickets 
        WHERE event_id = eventID;
        END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE fetch_organizer_event_tickets`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_organizer_event_tickets(
            IN eventID INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN 
        SELECT 
            id, 
            ticket_type, 
            quantity, 
            max_ticket_per_person AS ticket_per_person_quantity, 
            description, 
            price AS ticket_price, 
            status, 
            booked_quantity AS booked_count,
            quantity - booked_quantity AS remaining_count
        FROM events_tickets 
        WHERE event_id = eventID;
        END`);
        });
};
