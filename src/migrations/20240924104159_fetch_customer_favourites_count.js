/**
 * fetch cusotmer activities count like: favourites-event, favourites-organizer
 * create separate procedure to fetch booked tickets counts
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_customer_activities_count`)
    .then(() => {
        return knex.raw(`
            CREATE PROCEDURE fetch_customer_activities_count(
                    IN userIdValue BIGINT
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 

                SELECT count(object_type) AS object_count, object_type
                FROM users_favourites fev
                WHERE fev.user_id = userIdValue
                GROUP BY object_type;
        `);
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_customer_activities_count`)
    .then(() => {
        return knex.raw(`
            CREATE PROCEDURE fetch_customer_activities_count(
                    IN userIdValue BIGINT
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                SELECT 
                    COUNT(DISTINCT fev_event.object_id) AS event_count, 
                    COUNT(DISTINCT org_event.object_id) AS organizer_count,
                    COUNT(DISTINCT users_tickets.booking_id) AS ticket_count
                FROM users_tickets
                LEFT JOIN users_favourites fev_event ON fev_event.user_id = users_tickets.booked_by AND fev_event.object_type = 1
                LEFT JOIN users_favourites org_event ON org_event.user_id = users_tickets.booked_by AND org_event.object_type = 2
                WHERE booked_by = userIdValue; 
        `);
    })
};
