/**
 * add table to truncate: segments, users_segments
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS truncate_tables`)
      .then(() => {
        return knex.raw(`CREATE PROCEDURE truncate_tables()
            BEGIN 
            -- Disable foreign key constraints
            SET FOREIGN_KEY_CHECKS = 0;
    
            -- Truncate tables
            TRUNCATE TABLE admin_activity;
            TRUNCATE TABLE admin_user_linked_accounts;
            TRUNCATE TABLE admin_user_management;
            TRUNCATE TABLE app_static_page_content;
            TRUNCATE TABLE bookings;
            TRUNCATE TABLE events;
            TRUNCATE TABLE events_feedbacks;
            TRUNCATE TABLE events_tickets;
            TRUNCATE TABLE events_transactions;
            TRUNCATE TABLE organization;
            TRUNCATE TABLE organizers_followers;
            TRUNCATE TABLE organizer_gallery;
            TRUNCATE TABLE organizer_staff_members;
            TRUNCATE TABLE users;
            TRUNCATE TABLE users_bookings;
            TRUNCATE TABLE users_favourites;
            TRUNCATE TABLE users_linked_accounts;
            TRUNCATE TABLE users_queries;
            TRUNCATE TABLE users_tickets;
            TRUNCATE TABLE users_transactions;
            TRUNCATE TABLE segments;
            TRUNCATE TABLE users_segments;
    
            -- Re-enable foreign key constraints
            SET FOREIGN_KEY_CHECKS = 1;
            END`);
      });
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE truncate_tables`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE truncate_tables()
            BEGIN 
            -- Disable foreign key constraints
            SET FOREIGN_KEY_CHECKS = 0;
    
            -- Truncate tables
            TRUNCATE TABLE admin_activity;
            TRUNCATE TABLE admin_user_linked_accounts;
            TRUNCATE TABLE admin_user_management;
            TRUNCATE TABLE app_static_page_content;
            TRUNCATE TABLE bookings;
            TRUNCATE TABLE events;
            TRUNCATE TABLE events_feedbacks;
            TRUNCATE TABLE events_tickets;
            TRUNCATE TABLE events_transactions;
            TRUNCATE TABLE organization;
            TRUNCATE TABLE organizers_followers;
            TRUNCATE TABLE organizer_gallery;
            TRUNCATE TABLE organizer_staff_members;
            TRUNCATE TABLE users;
            TRUNCATE TABLE users_bookings;
            TRUNCATE TABLE users_favourites;
            TRUNCATE TABLE users_linked_accounts;
            TRUNCATE TABLE users_queries;
            TRUNCATE TABLE users_tickets;
            TRUNCATE TABLE users_transactions;
    
            -- Re-enable foreign key constraints
            SET FOREIGN_KEY_CHECKS = 1;
            END`);
      });
  };
  