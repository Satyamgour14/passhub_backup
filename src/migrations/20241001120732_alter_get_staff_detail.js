/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_staff_detail`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_staff_detail( 
            IN staffId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        SELECT id, organization_id, name, email, role, image_relative_path, member_user_id, created_by 
        FROM  organizer_staff_members
        WHERE id = staffId;
        
        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE get_staff_detail`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_staff_detail( 
            IN staffId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        SELECT id, organization_id, name, email, role, member_user_id, created_by 
        FROM  organizer_staff_members
        WHERE id = staffId;
        
        END`)
    });
};
