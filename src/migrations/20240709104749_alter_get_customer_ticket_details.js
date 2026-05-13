/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_customer_ticket_details`)
    .then (() => {
        return knex.raw(`CREATE PROCEDURE get_customer_ticket_details
    (
        IN bookingId INT
    )
    BEGIN
        SELECT 
            users_bookings.booking_id AS bookingId,
            events.id AS eventId,
            events.organization_id AS organizationId,
            events.event_name AS eventName,
            events.address,
            events.latitude, 
            events.longitude,
            DATE_FORMAT(events.start_date, "%Y-%m-%d") AS startDate,
            DATE_FORMAT(events.end_date, "%Y-%m-%d") AS endDate,
            events.start_at AS eventStartAt,
            events.end_at AS eventEndAt,
            events.currency_id AS currencyId,
            users_transactions.amount AS subTotal,
            users_transactions.processing_fee AS taxAndFees,
            users_transactions.total_amount AS total 
        FROM 
            users_bookings AS users_bookings
            
        LEFT JOIN bookings ON users_bookings.booking_id = bookings.booking_id
            
        INNER JOIN 
            events AS events ON events.id = bookings.event_id
        INNER JOIN 
            users_transactions AS users_transactions ON users_transactions.id = users_bookings.transaction_id
        WHERE 
            users_bookings.booking_id = bookingId AND 
            users_bookings.booking_status = 1
        ORDER BY 
        	users_bookings.booking_id DESC;
    END`);

    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_customer_ticket_details`)
    .then (() => {
        return knex.raw(`CREATE PROCEDURE get_customer_ticket_details
            (
                IN bookingId INT
            )
            BEGIN
                SELECT 
                    users_bookings.booking_id AS bookingId,
                    events.id AS eventId,
                    events.organization_id AS organizationId,
                    events.event_name AS eventName,
                    events.address,
                    DATE_FORMAT(events.start_date, "%Y-%m-%d") AS startDate,
                    DATE_FORMAT(events.end_date, "%Y-%m-%d") AS endDate,
                    events.start_at AS eventStartAt,
                    events.end_at AS eventEndAt,
                    events.currency_id AS currencyId,
                    users_transactions.amount AS subTotal,
                    users_transactions.processing_fee AS taxAndFees,
                    users_transactions.total_amount AS total 
                FROM 
                    users_bookings AS users_bookings
                    
                LEFT JOIN bookings ON users_bookings.booking_id = bookings.booking_id
                    
                INNER JOIN 
                    events AS events ON events.id = bookings.event_id
                INNER JOIN 
                    users_transactions AS users_transactions ON users_transactions.id = users_bookings.transaction_id
                WHERE 
                    users_bookings.booking_id = bookingId AND 
                    users_bookings.booking_status = 1
                ORDER BY 
                    users_bookings.booking_id DESC;
            END`);

    });
  
};