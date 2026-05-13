/**
 * 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_event_tickets_list`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_event_tickets_list_skip_self(
                    IN eventId INT,
                    IN userId INT
                    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                    SELECT 
                        events_tickets.id AS ticket_id, 
                        ticket_type, 
                        price AS ticket_price, 
                        booked_quantity AS booked_count, 
                        quantity - booked_quantity - COALESCE(
                            (
                                SELECT SUM(bookings.total_quantity)
                                FROM users_bookings
                                INNER JOIN bookings ON users_bookings.booking_id = bookings.booking_id
                                WHERE bookings.event_id = eventId
                                    AND bookings.event_ticket_type_id = events_tickets.id
                                    AND users_bookings.booking_status = 0
                                    AND users_bookings.user_id != userId
                            ), 0
                        ) AS remaining_count,

                        COALESCE(
                            (
                                SELECT SUM(bookings.total_quantity)
                                FROM users_bookings
                                INNER JOIN bookings ON users_bookings.booking_id = bookings.booking_id
                                WHERE bookings.event_id = eventId
                                    AND users_bookings.user_id = userId
                                    AND bookings.event_ticket_type_id = events_tickets.id
                                    AND users_bookings.booking_status = 0
                            ), 0
                        ) AS total_booking_quantity,

                        max_ticket_per_person AS ticket_per_person_quantity,
                        description
                    FROM events_tickets 
                    WHERE event_id = eventId AND status = 1;`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_event_tickets_list_skip_self`)
    .then(() => {
        return knex.raw(
                `CREATE PROCEDURE fetch_event_tickets_list(
                    IN eventId INT,
                    IN userId INT
                    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                    SELECT 
                        events_tickets.id AS ticket_id, 
                        ticket_type, 
                        price AS ticket_price, 
                        booked_quantity AS booked_count, 
                        quantity - booked_quantity - COALESCE(
                            (
                                SELECT SUM(users_bookings.total_quantity)
                                FROM users_bookings
                                WHERE users_bookings.event_id = eventId
                                    AND users_bookings.event_ticket_type_id = events_tickets.id
                                    AND users_bookings.booking_status = 0
                            ), 0
                        ) AS remaining_count,

                        COALESCE(
                            (
                                SELECT SUM(users_bookings.total_quantity)
                                FROM users_bookings
                                WHERE users_bookings.event_id = eventId
                                    AND users_bookings.user_id = userId
                                    AND users_bookings.event_ticket_type_id = events_tickets.id
                                    AND users_bookings.booking_status = 0
                            ), 0
                        ) AS total_booking_quantity,

                        max_ticket_per_person AS ticket_per_person_quantity,
                        description
                    FROM events_tickets 
                    WHERE event_id = eventId AND status = 1;`
            );
    });
};