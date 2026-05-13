/**
 * return flag for response
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_account_deleted`)
    .then(() => {
      return knex.raw(`CREATE PROCEDURE set_account_deleted(
        IN userIdValue BIGINT,
        IN deletedAtValue DATETIME,
        OUT successFlag INT
    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 

BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET successFlag = 0;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'USER_ACCOUNT_DELETATION_FAILED';
    END;

    -- Start transaction
    START TRANSACTION;

    -- Update user record to mark as deleted
    UPDATE users 
    SET is_deleted = 1,
        deleted_at = deletedAtValue 
    WHERE id = userIdValue;

    -- Delete user sessions
    DELETE FROM user_session WHERE user_id = userIdValue;

    SET successFlag = 1;

    -- Commit the transaction
    COMMIT;

    END`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE set_account_deleted`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE set_account_deleted(
        IN userIdValue BIGINT,
        IN deletedAtValue DATETIME
    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 

BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'USER_ACCOUNT_DELETATION_FAILED';
    END;

    -- Start transaction
    START TRANSACTION;

    -- Update user record to mark as deleted
    UPDATE users 
    SET is_deleted = 1,
        deleted_at = deletedAtValue 
    WHERE id = userIdValue;

    -- Delete user sessions
    DELETE FROM user_session WHERE user_id = userIdValue;

    -- Commit the transaction
    COMMIT;

    END`);
      });
};
