/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.raw(`DROP PROCEDURE IF EXISTS truncate_tables`)
  .then(() => {
    return knex.raw(`CREATE PROCEDURE truncate_tables()
        BEGIN 
        -- Disable foreign key constraints
        SET FOREIGN_KEY_CHECKS = 0;

        -- Truncate tables
        TRUNCATE TABLE users;
        TRUNCATE TABLE organization;
        TRUNCATE TABLE users_linked_accounts;
        TRUNCATE TABLE organizers_followers;
        TRUNCATE TABLE users_favourites;
        TRUNCATE TABLE events;
        TRUNCATE TABLE events_tickets;
        TRUNCATE TABLE users_tickets;
        TRUNCATE TABLE organizer_gallery;
        TRUNCATE TABLE organizer_staff_members;

        -- Re-enable foreign key constraints
        SET FOREIGN_KEY_CHECKS = 1;
        END`);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE truncate_tables`);  
};
