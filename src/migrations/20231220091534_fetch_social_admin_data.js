/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_social_admin_data`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE fetch_social_admin_data(IN socialKeyValue DOUBLE, IN socialTypeValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER select * from admin_user_linked_accounts where social_key = socialKeyValue and social_type = socialTypeValue`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_social_admin_data`)
};
