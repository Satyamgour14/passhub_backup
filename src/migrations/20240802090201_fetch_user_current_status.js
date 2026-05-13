/**
 * in this procedure marged both procedure (`fetch_organizer_current_status` and `fetch_customer_current_status`)
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_user_current_status`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_user_current_status(
            IN userId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
         
        SELECT organization_id, status
        FROM users
        WHERE id = userId`
    );
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_user_current_status`);
};
