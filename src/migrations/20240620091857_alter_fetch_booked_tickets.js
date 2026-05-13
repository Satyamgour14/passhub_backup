/**
 * fetch key name in camel case
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_booked_tickets`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_booked_tickets(
                    IN whereBookingId INT
                ) 
                NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                SELECT 
                    booking_id AS bookingId, 
                    bookings.event_id AS eventId, 
                    bookings.event_ticket_type_id AS eventTicketTypeId, 
                    bookings.total_quantity AS totalQuantity, 
                    bookings.price_of_ticket AS priceOfTicket,
                    events_tickets.ticket_type AS ticketType
                
                FROM bookings 
                LEFT JOIN events_tickets ON bookings.event_id = events_tickets.event_id  
                	AND bookings.event_ticket_type_id = events_tickets.id
                WHERE booking_id = whereBookingId
                    ORDER BY event_ticket_type_id DESC;`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_booked_tickets`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetch_booked_tickets(
                    IN whereBookingId INT
                ) 
                NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            SELECT 
                    booking_id AS bookingId, 
                    event_id AS eventId, 
                    event_ticket_type_id AS eventTicketTypeId, 
                    total_quantity AS totalQuantity, 
                    price_of_ticket AS priceOfTicket,
                    (
                        SELECT events_tickets.ticket_type 
                        FROM events_tickets
                        WHERE events_tickets.id = bookings.event_ticket_type_id
                    ) AS ticketType
                
                FROM bookings 
                WHERE booking_id = whereBookingId
                    ORDER BY event_ticket_type_id DESC;`
        );
    });
};