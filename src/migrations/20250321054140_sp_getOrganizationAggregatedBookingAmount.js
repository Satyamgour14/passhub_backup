/**
 * fetch organization aggregated booking amount
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getOrganizationsAggregatedDetails`)
        .then(`DROP PROCEDURE IF EXISTS getOrganizationAggregatedBookingAmount`)
        .then(() => {
            return knex.raw(`
            CREATE PROCEDURE getOrganizationAggregatedBookingAmount(
                IN lastProcessedBookingIdVal BIGINT
            )
            BEGIN
                SELECT 
                    org.id AS organizationId,
                    transaction_data.booking_date AS processedDate,
                    SUM(CASE 
                            WHEN transaction_data.currency_code = 'USD' 
                            THEN transaction_data.amount 
                            ELSE 0 
                        END) AS usd_amount,
                    SUM(CASE 
                            WHEN transaction_data.currency_code = 'ETB' 
                            THEN transaction_data.amount 
                            ELSE 0 
                        END) AS birr_amount,
                    MAX(transaction_data.booking_id) as lastProcessedId
                FROM organization org
                INNER JOIN (
                    SELECT 
                        e.organization_id,
                        e.id as event_id,               
                        ut.id AS transaction_id,
                        ut.amount AS amount,
                        cm.currency_code,
                        b.booking_id,
                        DATE(ub.booked_at) as booking_date
                    FROM events e
                    JOIN bookings b ON b.event_id = e.id
                    JOIN users_bookings ub ON b.booking_id = ub.booking_id AND ub.booking_status = 1
                    JOIN users_transactions ut ON ub.transaction_id = ut.id
                    JOIN currency_meta cm ON e.currency_id = cm.id
                    WHERE b.booking_id >  lastProcessedBookingIdVal
                    GROUP BY b.booking_id
                ) AS transaction_data 
                    ON transaction_data.organization_id = org.id 

                GROUP BY org.id, transaction_data.booking_date;
            END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getOrganizationAggregatedBookingAmount`)
};