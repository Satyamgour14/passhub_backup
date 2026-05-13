/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_event_dashboard_data`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_event_dashboard_data(IN eventIdValue INT, IN organizationIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT 
            events.id AS event_id,
            events_tickets.ticket_type AS ticket_type,
            events_tickets.booked_quantity As booked_count,
            events_tickets.booked_quantity AS total_booking,
            events_tickets.quantity AS total_quantity,
            events.view_count AS view_count,
            (
                SELECT COUNT(distinct users_bookings.user_id) 
                FROM users_bookings 
                LEFT JOIN bookings ON bookings.booking_id = users_bookings.booking_id
                WHERE users_bookings.booking_status = 1
                AND bookings.event_id = events.id  
            ) As ticket_buyers
            
        FROM 
            events 
        LEFT JOIN 
            events_tickets ON events_tickets.event_id = events.id
            
        WHERE 
            events.id = eventIdValue
            AND events.organization_id = organizationIdValue`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE get_event_dashboard_data`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_event_dashboard_data(IN eventIdValue INT, IN organizationIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT 
        events.id AS event_id,
        events_tickets.ticket_type AS ticket_type,
        events_tickets.booked_quantity As booked_count,
        events_tickets.booked_quantity AS total_booking,
        events_tickets.quantity AS total_quantity,
        events.view_count AS view_count,
        (SELECT COUNT(distinct users_bookings.user_id) FROM users_bookings WHERE users_bookings.event_id =        events.id AND users_bookings.booking_status = 1) As ticket_buyers
        
    FROM 
        events 
    LEFT JOIN 
        events_tickets ON events_tickets.event_id = events.id
        
    WHERE 
        events.id = eventIdValue
        AND events.organization_id = organizationIdValue`);
    })
};
