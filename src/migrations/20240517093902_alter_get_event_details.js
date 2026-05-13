/**
 * Increase timeZone & currencySymbol key.
 * Increase startDate, endDate, startAt, endAt key
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_event_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_event_details(IN eventIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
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
                SUM(et.price * et.booked_quantity) AS totalSales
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
                ticket_type as ticketType,
                price,
                quantity,
                booked_quantity as bookedQuantity,
                et.price * et.booked_quantity AS soldAmount
            FROM 
                events_tickets et
            WHERE 
                et.event_id = eventIdValue;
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
            return knex.raw(`CREATE PROCEDURE get_event_details(IN eventIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
            SELECT 
                e.id,
                e.cover_image,
                u.user_image_relative_path AS profile_img,
                e.event_name,
                DATE_FORMAT(e.start_date, "%d %b %Y") AS start_date,
                DATE_FORMAT(e.end_date, "%d %b %Y") AS end_date,
                COUNT(DISTINCT fav_count.user_id) AS favourite_count,
                e.fund_released,
                od.organization_name,
                u.bio,
                CONCAT(DATE_FORMAT(e.start_at, "%h:%i %p"), " - ", DATE_FORMAT(e.end_at, "%h:%i %p")) AS timing,
                e.address AS location,
                MIN(et.price) AS min_price,
                MAX(et.price) AS max_price,
                CONCAT("$", MIN(et.price), " - ", "$", MAX(et.price)) AS price_range,
                SUM(et.price * et.booked_quantity) AS total_sales
            FROM 
                events e
                LEFT JOIN events_tickets et ON e.id = et.event_id
                LEFT JOIN users u ON e.organizer_id = u.id
                LEFT JOIN users_favourites AS fav_count ON fav_count.object_id = u.id AND fav_count.object_type = 2
                LEFT JOIN organization od ON u.id = od.organizer_id
            WHERE 
                e.id = eventIdValue
            GROUP BY 
                e.id;
        
            SELECT 
                ticket_type,
                price,
                quantity,
                booked_quantity,
                et.price * et.booked_quantity AS sold_amount
            FROM 
                events_tickets et
            WHERE 
                et.event_id = eventIdValue;
        END`);
        })
};
