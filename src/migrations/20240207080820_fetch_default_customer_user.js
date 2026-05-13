/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_default_customer_user`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE fetch_default_customer_user(
                    IN organizationId INT
                ) 
                NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                SELECT id, email                        
                FROM users 
                WHERE organization_id = organizationId
                AND is_default_user = 1;`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw((`DROP PROCEDURE fetch_default_customer_user`)
    )
};