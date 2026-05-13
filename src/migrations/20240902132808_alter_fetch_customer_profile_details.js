/**
 * modified to fetch correct value event_count and organizer_count
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_customer_profile_details`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_customer_profile_details(
                    IN userIdValue BIGINT
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                SELECT 
                    users.id AS customer_id, 
                    first_name, 
                    last_name, 
                    email,
                    signup_type,
                    address, 
                    latitude, 
                    longitude, 
                    city, 
                    state, 
                    state_code, 
                    country, 
                    postal_code,
                    COUNT(DISTINCT fev_event.object_id) AS event_count, 
  					COUNT(DISTINCT fev_organizer.object_id) AS organizer_count, 
                    COUNT(DISTINCT users_tickets.booking_id) AS ticket_count,
                    user_image_relative_path AS profile_image, 
                    (CASE WHEN EXISTS (
                        SELECT 1 
                        FROM users_linked_accounts
                        WHERE users_linked_accounts.user_id = userIdValue
                            AND users_linked_accounts.social_type = '1'
                        ) THEN 1
                        ELSE 0
                    END ) AS google, 
                    
                    (CASE WHEN EXISTS (
                        SELECT 1 
                        FROM users_linked_accounts
                        WHERE users_linked_accounts.user_id = userIdValue
                            AND users_linked_accounts.social_type = '2'
                        ) THEN 1
                        ELSE 0
                    END ) AS facebook

                FROM users 

                LEFT JOIN users_favourites fev_event ON fev_event.user_id = users.id AND fev_event.object_type= 1
				LEFT JOIN users_favourites fev_organizer ON fev_organizer.user_id = users.id AND fev_organizer.object_type= 2
                LEFT JOIN users_tickets ON users_tickets.booked_by = users.id 
                
                WHERE users.id = userIdValue 
                    AND is_deleted = 0 
                    AND status = 1 
                LIMIT 1`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_customer_profile_details`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_customer_profile_details(
                    IN userIdValue INT
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                SELECT 
                    users.id AS customer_id, 
                    first_name, 
                    last_name, 
                    email,
                    signup_type,
                    address, 
                    latitude, 
                    longitude, 
                    city, 
                    state, 
                    state_code, 
                    country, 
                    postal_code,
                    COUNT(CASE WHEN object_type= 1 THEN 1 ELSE NULL END) AS event_count, 
                    COUNT(CASE WHEN object_type= 2 THEN 1 ELSE NULL END) AS organizer_count, 
                    COUNT(DISTINCT users_tickets.booking_id) AS ticket_count,
                    user_image_relative_path AS profile_image, 
                    (CASE WHEN EXISTS (
                        SELECT 1 
                        FROM users_linked_accounts
                        WHERE users_linked_accounts.user_id = userIdValue
                            AND users_linked_accounts.social_type = '1'
                        ) THEN 1
                        ELSE 0
                    END ) AS google, 
                    
                    (CASE WHEN EXISTS (
                        SELECT 1 
                        FROM users_linked_accounts
                        WHERE users_linked_accounts.user_id = userIdValue
                            AND users_linked_accounts.social_type = '2'
                        ) THEN 1
                        ELSE 0
                    END ) AS facebook

                FROM users 

                LEFT JOIN users_favourites ON users_favourites.user_id = users.id 
                LEFT JOIN users_tickets ON users_tickets.booked_by = users.id 
                
                WHERE users.id = userIdValue 
                    AND is_deleted = 0 
                    AND status = 1 
                LIMIT 1`
            );
        });
};