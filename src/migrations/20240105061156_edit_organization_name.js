/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS edit_organization_name`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE edit_organization_name(
            IN organizationName VARCHAR(255), 
            IN whereOrganizationId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        UPDATE organization SET 
            organization_name = organizationName 
        WHERE id = whereOrganizationId;
        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE edit_organization_name`)
};
