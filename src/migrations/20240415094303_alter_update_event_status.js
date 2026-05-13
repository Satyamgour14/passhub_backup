/**
 * change in where condition using organizationId instead of createdBy
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_event_status`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE update_event_status(
            IN eventId INT, 
            IN organizationId INT, 
            IN setStatus TINYINT(1)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
        BEGIN
            UPDATE events SET status = setStatus WHERE id = eventId AND organization_id = organizationId;
        END`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  
    return knex.raw(`DROP PROCEDURE update_event_status`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE update_event_status(
            IN eventId INT, 
            IN createdBy INT, 
            IN setStatus TINYINT(1)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
        BEGIN
            UPDATE events SET status = setStatus WHERE id = eventId AND created_by = createdBy;
        END`);
    });
};
