/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS add_member_user_id`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE add_member_user_id(
          IN uniqueRecordId VARCHAR(200),
          IN memberUserId INT
      ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
      BEGIN
          UPDATE organizer_staff_members 
          SET member_user_id = memberUserId
          WHERE unique_record_id = uniqueRecordId AND member_user_id IS null;
      END`);
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE add_member_user_id`)
};
