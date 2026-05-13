/**
 * Modified for favourite status key.
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_events_details`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_events_details(IN eventId INT, IN userIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select 
                events.id as event_id, 
                event_name, 
                events.description, 
                DATE_FORMAT(events.start_date, "%Y-%m-%d") as start_date, 
                DATE_FORMAT(events.end_date, "%Y-%m-%d") as end_date, 
                start_at, end_at, 
                events.address, 
                events.latitude, 
                events.longitude,
                IF(SUM(events_tickets.quantity) = SUM(events_tickets.booked_quantity)+SUM(events_tickets.hold_quantity),1, 0) as isSold,
                event_type, 
                events.currency_id, 
                events.time_zone, 
                min(events_tickets.price) as min_price, 
                max(events_tickets.price) as max_price, 
                organization.organization_name, 
                (
                    CASE WHEN object_id IS NOT NULL THEN 1 ELSE 0 END
                ) AS favourite_status, 
                events.cover_image, 
                users.id as organizer_id,
                users.user_image_relative_path AS organizer_image, 
                users.first_name, 
                users.last_name, 
                view_count 
                from events 
                left join events_tickets on events_tickets.event_id = events.id 
                left join organization on organization.id = events.organization_id 
                left join users_favourites on users_favourites.object_id = events.id 
                AND object_type = 1 AND users_favourites.user_id = userIdValue
                left join users on users.id = organization.organizer_id 
                where events.id = eventId limit 1`
            );
        });

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_events_details`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_events_details(IN eventId INT, IN userIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select 
                events.id as event_id, 
                event_name, 
                events.description, 
                DATE_FORMAT(events.start_date, "%Y-%m-%d") as start_date, 
                DATE_FORMAT(events.end_date, "%Y-%m-%d") as end_date, 
                start_at, end_at, 
                events.address, 
                event_type, 
                events.currency_id, 
                events.time_zone, 
                min(events_tickets.price) as min_price, 
                max(events_tickets.price) as max_price, 
                organization.organization_name, 
                (
                    CASE WHEN object_id IS NOT NULL THEN 1 ELSE 0 END
                ) AS favourite_status, 
                events.cover_image, 
                users.id as organizer_id,
                users.user_image_relative_path AS organizer_image, 
                users.first_name, 
                users.last_name, 
                view_count 
                from events 
                left join events_tickets on events_tickets.event_id = events.id 
                left join organization on organization.id = events.organization_id 
                left join users_favourites on users_favourites.object_id = events.id 
                AND object_type = 1 AND users_favourites.user_id = userIdValue
                left join users on users.id = organization.organizer_id 
                where events.id = eventId limit 1`
            );
        })

};