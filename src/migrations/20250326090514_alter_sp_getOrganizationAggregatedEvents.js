/**
 * correction to fetch lastProcessedId.. used MAX() to fetch max ID of each date
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getOrganizationAggregatedEvents`)
        .then(() => {
            return knex.raw(`
                CREATE PROCEDURE getOrganizationAggregatedEvents(
                    IN lastProcessedEventIdVal INT
                )
                BEGIN
                    SELECT 
                        org.id AS organizationId,
                        DATE(ev.created_on) AS processedDate,
                        MAX(ev.id) AS lastProcessedId,
                        COUNT(DISTINCT ev.id) AS events_count

                    FROM organization org
                    INNER JOIN events ev 
                        ON ev.organization_id = org.id 
                        AND ev.id > lastProcessedEventIdVal

                    GROUP BY org.id, DATE(ev.created_on);
                END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getOrganizationAggregatedEvents`)
        .then(() => {
            return knex.raw(`
        CREATE PROCEDURE getOrganizationAggregatedEvents(
            IN lastProcessedEventIdVal INT
        )
        BEGIN
            SELECT 
                org.id AS organizationId,
                DATE(ev.created_on) as processedDate,
                ev.id AS lastProcessedId,
                COUNT(DISTINCT ev.id) AS events_count
                
            FROM organization org
            INNER JOIN events ev 
                ON ev.organization_id = org.id 
                AND ev.id >lastProcessedEventIdVal
            
            GROUP BY org.id, DATE(ev.created_on);
        END`);
        });
};