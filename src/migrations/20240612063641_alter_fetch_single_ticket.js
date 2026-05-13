/**
 * 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_single_ticket`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_single_ticket(
            IN ticketId INT, 
            IN eventId INT) 
            NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN 
                SELECT 
                events_tickets.*, 
                events.organization_id, 
                events.organizer_id,

                events_tickets.quantity - events_tickets.booked_quantity - COALESCE(
                    (
                        SELECT SUM(bookings.total_quantity) 
                        FROM users_bookings
                        LEFT JOIN bookings ON users_bookings.booking_id = bookings.booking_id
                        WHERE bookings.event_id = events_tickets.event_id
                        AND bookings.event_ticket_type_id = events_tickets.id
                        AND users_bookings.booking_status = 0
                    ), 0
                ) AS remaining_count

                FROM events_tickets
                LEFT JOIN events ON events_tickets.event_id = events.id
                WHERE events_tickets.id = ticketId 
                AND events_tickets.event_id = eventId;
        END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE fetch_single_ticket`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_single_ticket(
        IN ticketId INT, 
        IN eventId INT) 
        NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN 
            SELECT events_tickets.*, events.organization_id, events.organizer_id,

            events_tickets.quantity - events_tickets.booked_quantity - COALESCE(
                (
                    SELECT SUM(users_bookings.total_quantity) 
                    FROM users_bookings
                    WHERE users_bookings.event_id = eventId
                    AND users_bookings.event_ticket_type_id = ticketId
                    AND users_bookings.booking_status = 0
                ), 0
            ) AS remaining_count

            FROM events_tickets
            LEFT JOIN events ON events_tickets.event_id = events.id
            WHERE events_tickets.id = ticketId 
            AND events_tickets.event_id = eventId;
    END`);
    });
};
