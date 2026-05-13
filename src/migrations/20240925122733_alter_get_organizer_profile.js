/**
 * check added with  event.is_deleted = 0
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
          u.phone_country_code AS phoneCountryCode,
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
          COUNT(e.id) AS total_events
      
        FROM
            users AS u
            
        LEFT JOIN
            organization AS org ON org.id = u.organization_id
        LEFT JOIN
            events AS e ON e.organizer_id = u.id
        AND
            e.status = 1 
        AND
            e.is_deleted = 0
        WHERE
            u.id = organizerId
        GROUP by u.id;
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
          u.phone_country_code AS phoneCountryCode,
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
          COUNT(e.id) AS total_events
      
        FROM
            users AS u
            
        LEFT JOIN
            organization AS org ON org.id = u.organization_id
        LEFT JOIN
            events AS e ON e.organizer_id = u.id
        AND
            e.status = 1 
        WHERE
            u.id = organizerId
        GROUP by u.id;
    END`)
        });
};
