/**
 * add signup_type key
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_organizer_profile`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_organizer_profile(IN organizerId INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
      SELECT
          u.email,
          u.notification_enable,
          u.bio,
          u.first_name, 
          u.last_name,
          CONCAT(u.phone_dial_code, ' ', u.phone_number) AS phone_number,
          u.address,
          u.latitude,
          u.longitude,
          u.city,
          u.state,
          u.state_code,
          u.country,
          u.postal_code,
          u.signup_type,
          u.user_image_relative_path AS profile_image,
          org.organization_name,
          COUNT(e.id) AS total_events,
      
          CASE
              WHEN EXISTS (
                  SELECT 1 
                  FROM users_linked_accounts
                  WHERE users_linked_accounts.user_id = organizerId 
                  AND users_linked_accounts.social_type = 1
              ) THEN 1
              ELSE 0
          END AS google_linked_status,
          CASE
              WHEN EXISTS (
                  SELECT 1 
                  FROM users_linked_accounts
                  WHERE users_linked_accounts.user_id = organizerId 
                  AND users_linked_accounts.social_type = 2
              ) THEN 1
              ELSE 0
          END AS facebook_linked_status
      
        FROM
            users AS u
            
        LEFT JOIN
            organization AS org ON org.organizer_id = u.id
        LEFT JOIN
            events AS e ON e.organizer_id = organizerId
        AND
            e.status = 1
        WHERE
            u.id = organizerId
        LIMIT 1;
    END`
            );
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE get_organizer_profile`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_organizer_profile(IN organizerId INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
            SELECT
                u.email,
                u.notification_enable,
                u.bio,
                u.first_name, 
                u.last_name,
                CONCAT(u.phone_dial_code, ' ', u.phone_number) AS phone_number,
                u.address,
                u.latitude,
                u.longitude,
                u.city,
                u.state,
                u.state_code,
                u.country,
                u.postal_code,
                u.user_image_relative_path AS profile_image,
                org.organization_name,
                COUNT(e.id) AS total_events,
            
                CASE
                    WHEN EXISTS (
                        SELECT 1 
                        FROM users_linked_accounts
                        WHERE users_linked_accounts.user_id = organizerId 
                        AND users_linked_accounts.social_type = 1
                    ) THEN 1
                    ELSE 0
                END AS google_linked_status,
                CASE
                    WHEN EXISTS (
                        SELECT 1 
                        FROM users_linked_accounts
                        WHERE users_linked_accounts.user_id = organizerId 
                        AND users_linked_accounts.social_type = 2
                    ) THEN 1
                    ELSE 0
                END AS facebook_linked_status
            
            FROM
                users AS u
                
            LEFT JOIN
                organization AS org ON org.organizer_id = u.id
            LEFT JOIN
                events AS e ON e.organizer_id = organizerId
            AND
                e.status = 1
            WHERE
                u.id = organizerId
            LIMIT 1;
        END`)
        });
};
