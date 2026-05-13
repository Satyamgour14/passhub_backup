/**
 * delete invited staff member permanently.
 * change user_type to customer so staff can use customer app. 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS delete_staff_member`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE delete_staff_member(
            IN staffId INT,
            OUT successFlag INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

        BEGIN
            DECLARE memberUserId INT DEFAULT NULL;

            DECLARE EXIT HANDLER FOR SQLEXCEPTION
            BEGIN
                ROLLBACK;
                SET successFlag = 0;
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'STAFF_ROLE_UPDATE_FAILED';
            END;

            -- Start transaction
            START TRANSACTION;

            -- Select the member_user_id into the local variable
            SELECT member_user_id INTO memberUserId
            FROM organizer_staff_members
            WHERE id = staffId;

            -- delete invited staff member permanently
            DELETE FROM organizer_staff_members WHERE id = staffId;

            -- Check if memberUserId is NOT NULL
            IF memberUserId IS NOT NULL THEN

                -- update user is deleted status and delete session
                UPDATE users SET 
                    user_type = 1, 
                    organization_id = NULL 
                WHERE id = memberUserId;

                DELETE FROM user_session 
                WHERE user_id = memberUserId;
           END IF;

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
    return knex.raw(`DROP PROCEDURE delete_staff_member`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE delete_staff_member(
            IN staffId INT,
            IN deletedAt DATETIME,
            OUT successFlag INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

        BEGIN
            DECLARE memberUserId INT DEFAULT NULL;

            DECLARE EXIT HANDLER FOR SQLEXCEPTION
            BEGIN
                ROLLBACK;
                SET successFlag = 0;
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'STAFF_ROLE_UPDATE_FAILED';
            END;

            -- Start transaction
            START TRANSACTION;

            -- Select the member_user_id into the local variable
            SELECT member_user_id INTO memberUserId
            FROM organizer_staff_members
            WHERE id = staffId;

            -- Check if memberUserId is NULL
            IF memberUserId IS NULL THEN
                -- delete invited staff member permanently if member id is null
                DELETE FROM organizer_staff_members WHERE id = staffId;
            ELSE
                -- update user is deleted status and delete session
                UPDATE users SET is_deleted = 1, deleted_at = deletedAt WHERE id = memberUserId;

                DELETE FROM user_session 
                WHERE user_id = memberUserId;

            END IF;

            SET successFlag = 1;

            -- Commit the transaction
            COMMIT;

        END`);
    });
};
