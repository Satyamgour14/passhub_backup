/**
 * correction in join with users_favourites table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_event_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_event_details(
                    IN eventIdValue INT
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN
                SELECT 
                    e.id,
                    e.cover_image as coverImage,
                    u.user_image_relative_path AS profileImage,
                    e.event_name as eventName,
                    e.start_date AS startDate,
                    e.end_date AS endDate,
                    e.start_at as startAt,
                    e.end_at as endAt,
                    COUNT(DISTINCT fav_count.user_id) AS favouriteCount,
                    e.fund_released as fundReleased,
                    od.organization_name as organizationName,
                    u.bio,
                    e.address AS location,
                    MIN(et.price) AS minPrice,
                    MAX(et.price) AS maxPrice,
                    currency_meta.currency_symbol as currencySymbol,
                    e.time_zone as timeZone,
                    (SELECT SUM(b.total_quantity * b.price_of_ticket)
                        FROM events e
                        INNER JOIN bookings b ON b.event_id = e.id
                        INNER JOIN users_bookings ub ON ub.booking_id = b.booking_id AND ub.booking_status = 1
                        WHERE e.id = eventIdValue
                    ) AS totalSales,
                    
                    e.event_type AS eventType,
                    CASE
                        WHEN e.status = 0 THEN 0
                        WHEN e.status = 1 AND e.end_date >=  CURDATE() THEN 1
                        WHEN e.status = 1 AND e.end_date < CURDATE() THEN 2
                    END AS eventStatus

                FROM 
                    events e
                    LEFT JOIN events_tickets et ON e.id = et.event_id
                    LEFT JOIN users u ON e.organizer_id = u.id
                    LEFT JOIN users_favourites AS fav_count ON fav_count.object_id = e.id AND fav_count.object_type = 1
                    LEFT JOIN organization od ON u.id = od.organizer_id
                    LEFT JOIN currency_meta ON currency_meta.id = e.currency_id
                WHERE 
                    e.id = eventIdValue
                GROUP BY 
                    e.id;

            SELECT 
                et.ticket_type AS ticketType,
                et.price,
                et.quantity,
                COALESCE(em.total_sold, 0) AS bookedQuantity,
                COALESCE(em.sold_amount, 0) AS soldAmount
            FROM events_tickets et
            LEFT JOIN (
                -- Get the latest aggregated data for each ticket type
                SELECT 
                    eventId,
                    ticketTypeId,
                    SUM(CASE WHEN matrixType = 'total_sold' THEN value ELSE 0 END) AS total_sold,
                    SUM(CASE WHEN matrixType = 'sold_amount' THEN value ELSE 0 END) AS sold_amount
                FROM event_matrix
                WHERE date = (
                    SELECT MAX(date) 
                    FROM event_matrix em2 
                    WHERE em2.eventId = event_matrix.eventId
                )
                GROUP BY eventId, ticketTypeId
            ) AS em ON em.eventId = et.event_id AND em.ticketTypeId = et.id
            WHERE et.event_id =  eventIdValue;
            END`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE get_event_details`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_event_details(
                IN eventIdValue INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            SELECT 
                e.id,
                e.cover_image as coverImage,
                u.user_image_relative_path AS profileImage,
                e.event_name as eventName,
                e.start_date AS startDate,
                e.end_date AS endDate,
                e.start_at as startAt,
                e.end_at as endAt,
                COUNT(DISTINCT fav_count.user_id) AS favouriteCount,
                e.fund_released as fundReleased,
                od.organization_name as organizationName,
                u.bio,
                e.address AS location,
                MIN(et.price) AS minPrice,
                MAX(et.price) AS maxPrice,
                currency_meta.currency_symbol as currencySymbol,
                e.time_zone as timeZone,
                (SELECT SUM(b.total_quantity * b.price_of_ticket)
                    FROM events e
                    INNER JOIN bookings b ON b.event_id = e.id
                    INNER JOIN users_bookings ub ON ub.booking_id = b.booking_id AND ub.booking_status = 1
                    WHERE e.id = eventIdValue
                ) AS totalSales,
                
                e.event_type AS eventType,
                CASE
                    WHEN e.status = 0 THEN 0
                    WHEN e.status = 1 AND e.end_date >=  CURDATE() THEN 1
                    WHEN e.status = 1 AND e.end_date < CURDATE() THEN 2
                END AS eventStatus

            FROM 
                events e
                LEFT JOIN events_tickets et ON e.id = et.event_id
                LEFT JOIN users u ON e.organizer_id = u.id
                LEFT JOIN users_favourites AS fav_count ON fav_count.object_id = u.id AND fav_count.object_type = 2
                LEFT JOIN organization od ON u.id = od.organizer_id
                LEFT JOIN currency_meta ON currency_meta.id = e.currency_id
            WHERE 
                e.id = eventIdValue
            GROUP BY 
                e.id;

        SELECT 
            et.ticket_type AS ticketType,
            et.price,
            et.quantity,
            COALESCE(em.total_sold, 0) AS bookedQuantity,
            COALESCE(em.sold_amount, 0) AS soldAmount
        FROM events_tickets et
        LEFT JOIN (
            -- Get the latest aggregated data for each ticket type
            SELECT 
                eventId,
                ticketTypeId,
                SUM(CASE WHEN matrixType = 'total_sold' THEN value ELSE 0 END) AS total_sold,
                SUM(CASE WHEN matrixType = 'sold_amount' THEN value ELSE 0 END) AS sold_amount
            FROM event_matrix
            WHERE date = (
                SELECT MAX(date) 
                FROM event_matrix em2 
                WHERE em2.eventId = event_matrix.eventId
            )
            GROUP BY eventId, ticketTypeId
        ) AS em ON em.eventId = et.event_id AND em.ticketTypeId = et.id
        WHERE et.event_id =  eventIdValue;
        END`);
    })
};
