/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_customers_who_make_organizer_favorite`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_customers_who_make_organizer_favourite(
            IN organizerId BIGINT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 

            SELECT 
            sess.device_token as deviceToken,
            sess.user_id as userId,
            sess.language,
            users.email,
            users.notification_enable as notificationEnable

            FROM users_favourites fav 
            INNER JOIN users on users.id=fav.user_id 
            INNER JOIN user_session sess ON sess.user_id=users.id 
            WHERE object_type = 2 AND object_id = organizerId AND users.status = 1 AND users.is_deleted = 0`
            )
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_customers_who_make_organizer_favourite`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_customers_who_make_organizer_favorite(
            IN organizerId BIGINT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 

            SELECT 
            sess.device_token,
            sess.user_id as customer_id,
            sess.language,
            users.email,
            users.notification_enable

            FROM users_favourites fav 
            INNER JOIN users on users.id=fav.user_id 
            INNER JOIN user_session sess ON sess.user_id=users.id 
            WHERE object_type = 2 AND object_id = organizerId AND users.status = 1 AND users.is_deleted = 0`
            )
        });
};

