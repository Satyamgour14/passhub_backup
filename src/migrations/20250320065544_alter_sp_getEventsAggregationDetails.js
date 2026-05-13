/**
 * group by added from ub.booked_at
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getEventsAggregationDetails`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE getEventsAggregationDetails(
                    IN lastAggregatedBookingId BIGINT
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                BEGIN
                    SELECT 
                        ev.id AS event_id,
                        et.id AS ticket_id,
                        b.total_quantity AS total_sold,
                        ub.booked_at,
                        (SELECT MAX(subB.booking_id) FROM users_bookings subB) as last_processed_id,
                        COALESCE(SUM(b.total_quantity * b.price_of_ticket), 0) AS sold_amount
                    FROM events ev
                    LEFT JOIN events_tickets et ON et.event_id = ev.id
                    LEFT JOIN bookings b ON b.event_id = ev.id AND b.event_ticket_type_id = et.id
                    INNER JOIN users_bookings ub ON b.booking_id = ub.booking_id 
                        AND ub.booking_status = 1
                        AND ub.booking_id > lastAggregatedBookingId 

                    GROUP BY ev.id, et.id, ub.booked_at
                    ORDER BY ub.booked_at ASC;
                END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getEventsAggregationDetails`)
    .then(() => {
        return knex.raw(`
        CREATE PROCEDURE getEventsAggregationDetails(IN lastAggregatedBookingId BIGINT)
            BEGIN
                SELECT 
                    ev.id AS event_id,
                    et.id AS ticket_id,
                    et.booked_quantity AS total_sold,
                    (SELECT MAX(subB.booking_id) FROM bookings subB) as last_processed_id,
                    COALESCE(
                        (
                            SELECT SUM(b.total_quantity * b.price_of_ticket)
                            FROM bookings b
                            INNER JOIN users_bookings ub ON b.booking_id = ub.booking_id
                            WHERE b.event_id = ev.id
                            AND b.event_ticket_type_id = et.id
                            AND ub.booking_status = 1
                            AND ub.booking_id > lastAggregatedBookingId
                        ),
                        0
                    ) AS sold_amount
                FROM events ev
                LEFT JOIN events_tickets et ON et.event_id = ev.id
                GROUP BY ev.id, et.id;
            END`);
    });
};