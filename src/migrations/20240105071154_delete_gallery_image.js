/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS delete_gallery_image`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE delete_gallery_image(
            IN imgId INT, 
            IN organizerId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        DELETE FROM organizer_gallery WHERE id = imgId AND organizer_id = organizerId;

        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE delete_gallery_image`)
};
