/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_event_tickets`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_event_tickets(
                IN eventId INT
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                SELECT 
                    events_tickets.id as ticket_id, 
                    ticket_type, 
                    price as ticket_price, 
                    booked_quantity as booked_count, 

                    quantity - booked_quantity - COALESCE(
                        (
                            SELECT SUM(bookings.total_quantity) 
                            FROM bookings
                            LEFT JOIN users_bookings ON bookings.booking_id = users_bookings.booking_id
                            WHERE bookings.event_id = eventId
                                AND bookings.event_ticket_type_id = events_tickets.id
                                AND users_bookings.booking_status = 0
                        ), 0
                    ) AS remaining_count,

                    max_ticket_per_person as ticket_per_person_quantity, 
                    events_tickets.description 
                    FROM events_tickets 
                    WHERE event_id = eventId AND status = 1`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_event_tickets`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_event_tickets(IN eventId INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT 
            events_tickets.id as ticket_id, 
            ticket_type, 
            price as ticket_price, 
            booked_quantity as booked_count, 

            quantity - booked_quantity - COALESCE(
                (
                    SELECT SUM(users_bookings.total_quantity) 
                    FROM users_bookings
                    WHERE users_bookings.event_id = eventId
                        AND users_bookings.event_ticket_type_id = events_tickets.id
                        AND users_bookings.booking_status = 0
                ), 0
            ) AS remaining_count,

            max_ticket_per_person as ticket_per_person_quantity, 
            events_tickets.description 
            FROM events_tickets 
            WHERE event_id = eventId AND status = 1`
            );
        });
};