/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_organizer_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_organizer_details(IN organizerIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT
            users.id,
            CONCAT(
                users.first_name,
                " ",
                users.last_name
            ) AS name,
            users.email,
            users.address,
            CONCAT(
                users.phone_dial_code,
                " ",
                users.phone_number
            ) AS contact,
            organization.organization_name as organizationName,
            COALESCE(
                SUM(
                    users_transactions.total_amount
                ),
                0
            ) AS paymentAmount,
            (SELECT COUNT(DISTINCT user_id) FROM users_favourites WHERE object_id = organizerIdValue AND object_type = 2) AS favouriteCount,
            users.user_image_relative_path AS image
            
        FROM
            users
        LEFT JOIN organization ON organization.id = users.organization_id
        LEFT JOIN events ON events.organizer_id = users.id
        LEFT JOIN users_bookings ON users_bookings.event_id = events.id AND users_bookings.booking_status = 1
        LEFT JOIN users_transactions ON users_bookings.transaction_id = users_transactions.id
        WHERE
            users.user_type = 2 AND users.id = organizerIdValue
        GROUP BY users.id`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE get_organizer_details`);
};
