/**
 * drop save_or_update_organization SP
 * Re-create create_organization
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS create_organization`)
    .then(() =>  knex.raw(`DROP PROCEDURE IF EXISTS save_or_update_organization`))
    .then(() => {
        return knex.raw(`CREATE PROCEDURE create_organization(
            IN organizationNameValue VARCHAR(100), 
            IN organizerIdValue BIGINT,
            OUT return_id INT
        )
        BEGIN
            INSERT INTO organization (organization_name, organizer_id) 
            VALUES (organizationNameValue, organizerIdValue);
            
            -- return organization id
            SET return_id = LAST_INSERT_ID();

        END`);
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE save_or_update_organization`)
    .then(() =>  knex.raw(`DROP PROCEDURE IF EXISTS create_organization`))
    .then(() => {
        return knex.raw(`CREATE PROCEDURE save_or_update_organization(
        IN organizationName VARCHAR(50), 
        IN organizerId BIGINT, 
        IN organizationId BIGINT, 
        OUT return_id BIGINT
    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
    
    BEGIN
        IF organizationId IS NULL THEN
            -- Insert new organization
            INSERT INTO organization (organization_name, organizer_id) 
            VALUES (organizationName, organizerId);
    
            -- return organization id
            SET return_id = LAST_INSERT_ID();
        ELSE
            -- Update existing organization
            UPDATE organization 
            SET organization_name = organizationName 
            WHERE id = organizationId;
    
            -- return organization id
            SET return_id = organizationId;
        END IF;
    END`)
})
};
