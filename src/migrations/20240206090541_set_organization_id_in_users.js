/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_organization_id_in_users`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE set_organization_id_in_users(
            IN userId INT, 
            IN organizationId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        UPDATE users 
        SET organization_id = organizationId
        WHERE id = userId;`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE set_organization_id_in_users`)
};
