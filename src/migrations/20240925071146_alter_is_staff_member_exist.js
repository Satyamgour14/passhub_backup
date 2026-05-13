/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS is_staff_member_exist`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE is_staff_member_exist( 
            IN whereEmail VARCHAR(255)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
            DECLARE recordCount INT;

            SELECT COUNT(*) INTO recordCount
            FROM organizer_staff_members
            WHERE email = whereEmail;
    
            IF recordCount > 0 THEN
                SELECT 1 AS result;
            ELSE
                SELECT 0 AS result;
            END IF;

        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE is_staff_member_exist`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE is_staff_member_exist(
            IN whereOrganizationId INT, 
            IN whereEmail VARCHAR(255),
            IN whereUserRole INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
            DECLARE recordCount INT;

            SELECT COUNT(*) INTO recordCount
            FROM organizer_staff_members
            WHERE organization_id = whereOrganizationId
                AND email = whereEmail
                AND role = whereUserRole;
    
            IF recordCount > 0 THEN
                SELECT 1 AS result;
            ELSE
                SELECT 0 AS result;
            END IF;

        END`)
    });
};
