/**
 * fetch organization aggregated booking amount
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getOrganizationAggregatedFavourites`)
        .then(() => {
            return knex.raw(`
            CREATE PROCEDURE getOrganizationAggregatedFavourites()
            BEGIN

                SELECT 
                    org.id AS organizationId,
                    DATE(uf.added_datetime) AS processedDate,
                    (
                        SELECT COUNT(*) FROM users_favourites ufsub 
                        WHERE ufsub.object_id = org.organizer_id AND ufsub.object_type = 2 AND ufsub.added_datetime <= uf.added_datetime
                    ) AS favorite_count
                FROM organization org
                INNER JOIN users_favourites uf 
                    ON uf.object_id = org.organizer_id AND uf.object_type = 2
                WHERE uf.id > 0
                GROUP BY org.organizer_id, DATE(uf.added_datetime);

            END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getOrganizationAggregatedFavourites`)
};