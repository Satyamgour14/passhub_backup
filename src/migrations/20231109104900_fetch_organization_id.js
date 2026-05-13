/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.raw(`DROP PROCEDURE IF EXISTS fetch_organization_id`)
  .then(() => {
    return knex.raw(`CREATE PROCEDURE fetch_organization_id(IN organizerIdValue INT)
    select organization_id from organizer_staff_members where member_user_id = organizerIdValue limit 1;`)
  })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE fetch_organization_id`)
};
