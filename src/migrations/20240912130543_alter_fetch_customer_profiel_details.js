/**
 * fetch notification enable key to avoid the use of fetch_notification_status SP
 * drop fetch_notification_status SP
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_customer_profile_details`)
        .then(() => knex.raw(`DROP PROCEDURE IF EXISTS fetch_notification_status`))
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
                    user_image_relative_path AS profile_image, 
                    notification_enable,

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
            
            WHERE users.id = userIdValue 
                AND is_deleted = 0 
                AND status = 1 
            LIMIT 1`
            );
        });
};