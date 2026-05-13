/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS check_event_name_exist`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE check_event_name_exist(
        IN eventName VARCHAR(255), 
        IN whereNotEventId INT) 
      NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
      BEGIN 
          DECLARE eventCount INT;
          IF whereNotEventId IS NULL THEN
            -- Fetch only based on eventName when whereNotEventId is NULL
            SELECT COUNT(id) INTO eventCount FROM events WHERE event_name = eventName COLLATE utf8mb4_general_ci;
        ELSE
            -- Fetch based on eventName and exclude the specified whereNotEventId
            SELECT COUNT(id) INTO eventCount FROM events WHERE event_name = eventName COLLATE utf8mb4_general_ci AND id != whereNotEventId;
        END IF;
  
          IF eventCount > 0 THEN
              SELECT TRUE AS event_exists;
          ELSE
              SELECT FALSE AS event_exists;
          END IF;
      END`);
    });
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function(knex) {
      return knex.raw(`DROP PROCEDURE check_event_name_exist`);
  };
  