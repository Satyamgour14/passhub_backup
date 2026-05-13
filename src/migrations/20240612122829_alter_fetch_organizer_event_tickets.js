/**
 * fetch remaining_count key at tickets level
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
            quantity - booked_quantity - COALESCE(
                (
                    SELECT SUM(bookings.total_quantity)
                    FROM bookings 
                    LEFT JOIN users_bookings ON bookings.booking_id = users_bookings.booking_id
                    WHERE bookings.event_id = eventID
                        AND bookings.event_ticket_type_id = events_tickets.id
                        AND users_bookings.booking_status = 0
                 ), 0
             ) AS remaining_count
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
            return knex.raw(`CREATE PROCEDURE fetch_organizer_event_tickets(IN eventID INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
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
            quantity - booked_quantity - COALESCE(
                (
                    SELECT SUM(users_bookings.total_quantity)
                    FROM users_bookings 
                    WHERE users_bookings.event_id = eventID
                    AND users_bookings.event_ticket_type_id = events_tickets.id
                    AND users_bookings.booking_status = 0
                 ), 0
             ) AS remaining_count
        FROM events_tickets 
        WHERE event_id = eventID;
        END`);
        });
};
