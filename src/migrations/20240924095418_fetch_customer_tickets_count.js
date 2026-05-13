/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_customer_tickets_count`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_customer_tickets_count(
            IN customerId BIGINT
        )
        BEGIN
            SELECT 
            COUNT(id) AS ticket_count
            FROM users_tickets
            WHERE booked_by = customerId;
        END`);
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
*/
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_customer_tickets_count`);
};
