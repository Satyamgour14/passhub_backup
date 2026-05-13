/**
 * group by b.booking_id in transaction_data to get correct amount
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getOrganizationsAggregatedDetails`)
        .then(() => {
            return knex.raw(`
            CREATE PROCEDURE getOrganizationsAggregatedDetails()
            BEGIN
                SELECT 
                    org.id AS organizationId,
                    
                    COUNT(DISTINCT ev.id) AS event_count,
                    (
                        SELECT COUNT(DISTINCT user_id) 
                        FROM users_favourites 
                        WHERE object_id = org.organizer_id AND object_type = 2
                    ) AS favorite_count,
                    
                    SUM(CASE 
                            WHEN transaction_data.currency_code = 'USD' 
                            THEN transaction_data.amount 
                            ELSE 0 
                        END) AS usd_amount,
                    SUM(CASE 
                            WHEN transaction_data.currency_code = 'ETB' 
                            THEN transaction_data.amount 
                            ELSE 0 
                        END) AS bir_amount
                FROM organization org
                LEFT JOIN events ev ON ev.organization_id = org.id
                LEFT JOIN (
                    SELECT 
                       e.organization_id,
                       e.id as event_id,               
                       ut.id AS transaction_id,
                       ut.amount AS amount,
                       cm.currency_code
                    FROM events e
                    JOIN bookings b ON b.event_id = e.id
                    JOIN users_bookings ub ON b.booking_id = ub.booking_id AND ub.booking_status = 1
                    JOIN users_transactions ut ON ub.transaction_id = ut.id
                    JOIN currency_meta cm ON e.currency_id = cm.id
                    group by b.booking_id
                ) AS transaction_data 
                    ON transaction_data.organization_id = org.id and ev.id = transaction_data.event_id

                GROUP BY org.id;
            END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getOrganizationsAggregatedDetails`)
    .then(() => {
        return knex.raw(`
        CREATE PROCEDURE getOrganizationsAggregatedDetails()
        BEGIN
            SELECT 
                org.id AS organizationId,
                
                COUNT(DISTINCT ev.id) AS event_count,
                (
                    SELECT COUNT(DISTINCT user_id) 
                    FROM users_favourites 
                    WHERE object_id = org.organizer_id AND object_type = 2
                ) AS favorite_count,
                
                SUM(CASE 
                        WHEN transaction_data.currency_code = 'USD' 
                        THEN transaction_data.amount 
                        ELSE 0 
                    END) AS usd_amount,
                SUM(CASE 
                        WHEN transaction_data.currency_code = 'ETB' 
                        THEN transaction_data.amount 
                        ELSE 0 
                    END) AS bir_amount
            FROM organization org
            LEFT JOIN events ev ON ev.organization_id = org.id
            LEFT JOIN (
                SELECT 
                   e.organization_id,
                   e.id as event_id,               
                   ut.id AS transaction_id,
                   ut.amount AS amount,
                   cm.currency_code
                FROM events e
                JOIN bookings b ON b.event_id = e.id
                JOIN users_bookings ub ON b.booking_id = ub.booking_id AND ub.booking_status = 1
                JOIN users_transactions ut ON ub.transaction_id = ut.id
                JOIN currency_meta cm ON e.currency_id = cm.id
                group by e.id
            ) AS transaction_data 
                ON transaction_data.organization_id = org.id and ev.id = transaction_data.event_id

            GROUP BY org.id;
        END`);
    });
};