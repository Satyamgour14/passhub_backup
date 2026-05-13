/**
 * -remove unnesessury join with organizers_followers table
 * -correct the favourites status
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_favourite_organizers`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_favourite_organizers(
                IN userIdValue INT, 
                IN limitValue INT, 
                IN offsetValue INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 

            BEGIN
                -- Prepare the query with proper joins and parameterized values
                SELECT
                    users_favourites.object_id AS organizer_id,
                    users.first_name,
                    users.last_name,
                    organization.organization_name,
                    1 AS favourite_status,
                    users.user_image_relative_path

                FROM users_favourites
                INNER JOIN users ON users_favourites.object_id = users.id
                INNER JOIN organization ON organization.organizer_id = users.id

                WHERE users_favourites.user_id = userIdValue AND users_favourites.object_type = 2
                ORDER BY users_favourites.added_datetime DESC
                LIMIT limitValue OFFSET offsetValue;
            END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_favourite_organizers`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_favourite_organizers(
            IN userIdValue INT, 
            IN limitValue INT, 
            IN offsetValue INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 

        BEGIN
            -- Prepare the query with proper joins and parameterized values
            SELECT
                users_favourites.object_id AS organizer_id,
                users.first_name,
                users.last_name,
                organization.organization_name,
                COALESCE(users_favourites.object_id IS NOT NULL, 1, 0) AS favourite_status,
                users.user_image_relative_path

            FROM users_favourites
            LEFT JOIN users ON users_favourites.object_id = users.id
            LEFT JOIN organization ON organization.organizer_id = users.id

            WHERE users_favourites.user_id = userIdValue AND users_favourites.object_type = 2
            ORDER BY users_favourites.added_datetime DESC
            LIMIT limitValue OFFSET offsetValue;
        END`);
    });
};