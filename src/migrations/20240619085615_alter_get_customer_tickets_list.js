/**
 * Return response with added key ticketId 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_customer_tickets_list`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_customer_tickets_list(IN bookingId INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
        SELECT 
            users_tickets.id as ticketId,
            users_tickets.event_ticket_type_id AS eventTicketTypeId,
            events_tickets.ticket_type AS ticketType,
            bookings.total_quantity AS totalPurchased,
            events_tickets.description AS ticketDescription,
            (bookings.price_of_ticket * bookings.total_quantity) AS priceOfTicket,
            users_tickets.is_shared AS isShared,
            users_tickets.shared_to_email AS sharedToEmail,
            users_tickets.shared_at AS sharedAt,
            users_tickets.is_scanned AS isScanned,
            users_tickets.scanned_at AS scannedAt,
            users_tickets.unique_record_id AS uniqueRecordId,
            COALESCE(
                (
                    SELECT COUNT(users_tickets.is_shared)
                    FROM users_tickets
                    WHERE users_tickets.event_ticket_type_id = bookings.event_ticket_type_id 
                    AND bookings.booking_id = users_tickets.booking_id
                    AND users_tickets.is_shared = 1
                ), 0
            ) AS totalShared,
            (bookings.total_quantity - COALESCE(
                (
                    SELECT COUNT(users_tickets.is_shared)
                	FROM users_tickets
                	WHERE users_tickets.event_ticket_type_id = bookings.event_ticket_type_id 
                    	AND bookings.booking_id = users_tickets.booking_id
                		AND users_tickets.is_shared = 1
            	), 0)) AS totalAvailable
        FROM 
            users_tickets 
        INNER JOIN 
            events_tickets ON events_tickets.id = users_tickets.event_ticket_type_id 
       -- INNER JOIN 
         --   users_bookings ON users_bookings.event_ticket_type_id = users_tickets.event_ticket_type_id 
           -- AND users_bookings.booking_id = users_tickets.booking_id
           
           INNER JOIN users_bookings ON users_bookings.booking_id = users_tickets.booking_id
           
           INNER JOIN bookings ON bookings.event_ticket_type_id = users_tickets.event_ticket_type_id
         	AND bookings.booking_id = users_tickets.booking_id
           
           
        WHERE 
            users_tickets.booking_id = bookingId 
            AND users_bookings.booking_status = 1
        GROUP BY 
            users_tickets.id 
        ORDER BY 
            users_bookings.booking_id DESC;
    END`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_customer_tickets_list`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_customer_tickets_list(
        IN bookingId INT
    ) 
    BEGIN
        SELECT 
            users_tickets.event_ticket_type_id AS eventTicketTypeId,
            events_tickets.ticket_type AS ticketType,
            bookings.total_quantity AS totalPurchased,
            events_tickets.description AS ticketDescription,
            (bookings.price_of_ticket * bookings.total_quantity) AS priceOfTicket,
            users_tickets.is_shared AS isShared,
            users_tickets.shared_to_email AS sharedToEmail,
            users_tickets.shared_at AS sharedAt,
            users_tickets.is_scanned AS isScanned,
            users_tickets.scanned_at AS scannedAt,
            users_tickets.unique_record_id AS uniqueRecordId,
            COALESCE(
                (
                    SELECT COUNT(users_tickets.is_shared)
                    FROM users_tickets
                    WHERE users_tickets.event_ticket_type_id = bookings.event_ticket_type_id 
                    AND bookings.booking_id = users_tickets.booking_id
                    AND users_tickets.is_shared = 1
                ), 0
            ) AS totalShared,
            (bookings.total_quantity - COALESCE(
                (
                    SELECT COUNT(users_tickets.is_shared)
                	FROM users_tickets
                	WHERE users_tickets.event_ticket_type_id = bookings.event_ticket_type_id 
                    	AND bookings.booking_id = users_tickets.booking_id
                		AND users_tickets.is_shared = 1
            	), 0)) AS totalAvailable
        FROM 
            users_tickets 
        INNER JOIN 
            events_tickets ON events_tickets.id = users_tickets.event_ticket_type_id 
       -- INNER JOIN 
         --   users_bookings ON users_bookings.event_ticket_type_id = users_tickets.event_ticket_type_id 
           -- AND users_bookings.booking_id = users_tickets.booking_id
           
           INNER JOIN users_bookings ON users_bookings.booking_id = users_tickets.booking_id
           
           INNER JOIN bookings ON bookings.event_ticket_type_id = users_tickets.event_ticket_type_id
         	AND bookings.booking_id = users_tickets.booking_id
           
           
        WHERE 
            users_tickets.booking_id = bookingId 
            AND users_bookings.booking_status = 1
        GROUP BY 
            users_tickets.id 
        ORDER BY 
            users_bookings.booking_id DESC;
    END`);
        })
};