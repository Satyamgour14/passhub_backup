/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS delete_events`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE delete_events(
            IN deleteStatus TINYINT(1), 
            IN deletedBy INT(11), 
            IN deletedAt DATETIME, 
            IN whereEventId INT(11), 
            IN whereCreatedBy INT(11)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN 
            UPDATE events SET is_deleted = deleteStatus, deleted_by = deletedBy, deleted_at = deletedAt WHERE id = whereEventId AND created_by = whereCreatedBy;
        END`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  
    return knex.raw(`DROP PROCEDURE delete_events`)
};
