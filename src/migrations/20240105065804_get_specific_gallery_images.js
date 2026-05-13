/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_specific_gallery_images`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_specific_gallery_images(
            IN imgIds VARCHAR(50), 
            IN organizerId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        SELECT id, gallery_image_relative_path 
        FROM organizer_gallery 
        WHERE FIND_IN_SET(id, imgIds) > 0 
          AND organizer_id = organizerId;
        
        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE get_specific_gallery_images`)
};
