/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.raw(`DROP PROCEDURE IF EXISTS is_valid_user`)
  .then(() => {
    return knex.raw(
        `CREATE PROCEDURE is_valid_user(
            IN userId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

        SELECT organization_id, status, is_deleted 
        FROM users 
        WHERE id = userId;
    `);
  });

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
*/
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE is_valid_user`)
  
};
