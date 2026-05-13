/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS create_staff_member`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE create_staff_member(
        IN createdAtValue VARCHAR(20), 
        IN createdByValue INT, 
        IN emailValue VARCHAR(100), 
        IN imageValue VARCHAR(550), 
        IN memberUserIdValue INT, 
        IN nameValue VARCHAR(100), 
        IN organizationIdValue INT, 
        IN roleValue INT, 
        IN uniqueRecordIdValue VARCHAR(50), 
        OUT return_id INT)
  
      BEGIN
      
      INSERT INTO organizer_staff_members (created_at, created_by, email, image_relative_path, member_user_id, name, organization_id, role, unique_record_id) 
      VALUES (createdAtValue, createdByValue, emailValue, imageValue, memberUserIdValue, nameValue, organizationIdValue, roleValue, uniqueRecordIdValue);
                      
      SET return_id = LAST_INSERT_ID();
      END`)
    })
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function(knex) {
      return knex.raw(`DROP PROCEDURE create_staff_member`)
      .then(() => {
        return knex.raw(`CREATE PROCEDURE create_staff_member(
          IN createdAtValue VARCHAR(20), 
          IN createdByValue INT, 
          IN emailValue VARCHAR(100), 
          IN imageValue VARCHAR(100), 
          IN memberUserIdValue INT, 
          IN nameValue VARCHAR(100), 
          IN organizationIdValue INT, 
          IN roleValue INT, 
          IN uniqueRecordIdValue VARCHAR(50), 
          OUT return_id INT)
    
        BEGIN
        
        INSERT INTO organizer_staff_members (created_at, created_by, email, image_relative_path, member_user_id, name, organization_id, role, unique_record_id) 
        VALUES (createdAtValue, createdByValue, emailValue, imageValue, memberUserIdValue, nameValue, organizationIdValue, roleValue, uniqueRecordIdValue);
                        
        SET return_id = LAST_INSERT_ID();
        END`)
    })
  };
  