/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS check_ticket_availability`)
    .then(() => {
        return knex.raw(`
            CREATE PROCEDURE check_ticket_availability (
                IN bookingId INT,
                IN ticketTypeId INT
            )
            BEGIN
                SELECT 
                    (bookings.total_quantity - COALESCE((
                        SELECT COUNT(users_tickets.is_shared)
                        FROM users_tickets
                        WHERE users_tickets.event_ticket_type_id = bookings.event_ticket_type_id
                        AND users_tickets.is_shared = 1 
                        AND users_tickets.booking_id = bookingId
                    ), 0)) AS totalAvailable,
                    COALESCE(
                        (
                            SELECT COUNT(users_tickets.is_shared)
                            FROM users_tickets
                            WHERE users_tickets.event_ticket_type_id = bookings.event_ticket_type_id
                            AND users_tickets.is_shared = 1 
                            AND users_tickets.booking_id = bookingId
                        ), 0
                    ) AS totalShared
                FROM users_tickets
                
                LEFT JOIN users_bookings ON users_bookings.booking_id = users_tickets.booking_id
                
                INNER JOIN bookings ON bookings.event_ticket_type_id = users_tickets.event_ticket_type_id 
                
                WHERE users_bookings.booking_id = bookingId 
                AND users_bookings.booking_status = 1
                AND bookings.event_ticket_type_id = ticketTypeId;
            END
        `);
    });
    


};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS check_ticket_availability`)
    .then(() => {
        return knex.raw(`
            CREATE PROCEDURE check_ticket_availability (
                IN bookingId INT,
                IN ticketTypeId INT
            )
            BEGIN
                SELECT 
                    users_tickets.unique_record_id AS uniqueRecordId,
                    users_tickets.event_id,
                    (users_bookings.total_quantity - COALESCE((
                        SELECT COUNT(users_tickets.is_shared)
                        FROM users_tickets
                        WHERE users_tickets.event_ticket_type_id = users_bookings.event_ticket_type_id
                        AND users_tickets.is_shared = 1 
                        AND users_tickets.booking_id = bookingId
                    ), 0)) AS totalAvailable,
                    COALESCE(
                        (
                            SELECT COUNT(users_tickets.is_shared)
                            FROM users_tickets
                            WHERE users_tickets.event_ticket_type_id = users_bookings.event_ticket_type_id
                            AND users_tickets.is_shared = 1 
                            AND users_tickets.booking_id = bookingId
                        ), 0
                    ) AS totalShared
                FROM 
                    users_tickets 
                INNER JOIN 
                    users_bookings ON users_bookings.event_ticket_type_id = users_tickets.event_ticket_type_id 
                WHERE 
                    users_bookings.booking_id = bookingId AND 
                    users_bookings.booking_status = 1 AND 
                    users_bookings.event_ticket_type_id = ticketTypeId;
            END
        `);
    });
  
};