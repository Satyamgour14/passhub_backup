/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS delete_staff_parmanently`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE delete_staff_parmanently( 
            IN staffId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        DELETE FROM organizer_staff_members
        WHERE id = staffId;
        
        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
      return knex.raw(`DROP PROCEDURE IF EXISTS delete_staff_parmanently`)
};
