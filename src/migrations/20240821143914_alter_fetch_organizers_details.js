/**
 * add organization_id field
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_organizers_details`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetch_organizers_details(
                IN userIdValue INT, 
                IN organizerIdValue INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            select 
                users.id as organizer_id, 
                users.organization_id, 
                organization.organization_name, 
                users.first_name, 
                users.last_name, 
                users.email, 
                COUNT(DISTINCT events.id) as events_count, 
                (CASE WHEN object_id IS NOT NULL THEN 1 ELSE 0 END) AS favourite_status, 
                users.bio, 
                users.user_image_relative_path AS organizer_picture 
            from users 
            left join organization on organization.organizer_id = users.id 
            left join users_favourites on users_favourites.object_type = 2 
                and users_favourites.user_id = userIdValue 
                and users_favourites.object_id = users.id 
            left join events on events.organizer_id = users.id 
            where users.id = organizerIdValue 
                and users.user_type = 2
                and users.is_deleted = 0 
                and users.status = 1 
            limit 1`
        );
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_organizers_details`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetch_organizers_details(
                IN userIdValue INT, 
                IN organizerIdValue INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            select 
                users.id as organizer_id, 
                organization.organization_name, 
                users.first_name, 
                users.last_name, 
                users.email, 
                COUNT(DISTINCT events.id) as events_count, 
                (CASE WHEN object_id IS NOT NULL THEN 1 ELSE 0 END) AS favourite_status, 
                users.bio, 
                users.user_image_relative_path AS organizer_picture 
            from users 
            left join organization on organization.organizer_id = users.id 
            left join users_favourites on users_favourites.object_type = 2 
                and users_favourites.user_id = userIdValue 
                and users_favourites.object_id = users.id 
            left join events on events.organizer_id = users.id 
            where users.id = organizerIdValue 
                and users.user_type = 2
                and users.is_deleted = 0 
                and users.status = 1 
            limit 1`
        );
    });
};