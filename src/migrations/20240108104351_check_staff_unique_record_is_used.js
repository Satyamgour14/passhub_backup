/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.raw(`DROP PROCEDURE IF EXISTS check_staff_unique_record_is_used`)
  .then(() => {
    return knex.raw(`CREATE PROCEDURE check_staff_unique_record_is_used(
        IN uniqueRecordId VARCHAR(200)
    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
    BEGIN
        SELECT * FROM organizer_staff_members 
        WHERE unique_record_id = uniqueRecordId AND member_user_id IS null;
    END`);
  })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE check_staff_unique_record_is_used`);
};
