/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS create_organization`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE create_organization(IN organizationNameValue VARCHAR(100), IN organizerIdValue INT, OUT return_id INT)
        BEGIN
        INSERT INTO organization (organization_name, organizer_id) 
        VALUES (organizationNameValue, organizerIdValue);
        
        SET return_id = LAST_INSERT_ID();

        END`);
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE create_organization`)
};
