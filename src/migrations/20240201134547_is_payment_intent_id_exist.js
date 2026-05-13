/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS is_payment_intent_id_exist`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE is_payment_intent_id_exist(
            IN intentId VARCHAR(100)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            DECLARE recordCount INT;

            SELECT COUNT(*) INTO recordCount
            FROM users_transactions
            WHERE transation_key = intentId;

            IF recordCount > 0 THEN
                SELECT 1 AS result;
            ELSE
                SELECT 0 AS result;
            END IF;
        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE is_payment_intent_id_exist`)
};