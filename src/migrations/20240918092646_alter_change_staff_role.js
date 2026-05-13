/** Modifications
 * - Fetch memberUserId internally and do not pass as a parameter.
 * - Renanme the name STAFF_ROLE_UPDATAION_FAILED TO STAFF_ROLE_UPDATE_FAILED.
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS change_staff_role`)
        .then (() => knex.raw(`DROP PROCEDURE IF EXISTS reset_staff_device_info_and_user_type`))
    
        .then(() => {
            return knex.raw(`CREATE PROCEDURE change_staff_role(
                IN StaffId BIGINT,
                IN updateStaffRole INT,
                IN updateUserType INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            DECLARE memberUserId INT DEFAULT NULL;

            DECLARE EXIT HANDLER FOR SQLEXCEPTION
            BEGIN
                ROLLBACK;
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'STAFF_ROLE_UPDATE_FAILED';
            END;

            -- Start transaction
            START TRANSACTION;

            -- Select the member_user_id into the local variable
            SELECT member_user_id INTO memberUserId
            FROM organizer_staff_members
            WHERE id = staffId;

            -- Update staff role
            UPDATE organizer_staff_members 
            SET role = updateStaffRole 
            WHERE id = StaffId;

            -- Check if memberUserId is not NULL
            IF memberUserId IS NOT NULL THEN

                -- Change user type
                UPDATE users 
                SET user_type = updateUserType 
                WHERE id = memberUserId;

                -- Reset headers (delete session)
                DELETE FROM user_session 
                WHERE user_id = memberUserId;

            END IF;

            -- Commit the transaction
            COMMIT;

        END;`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE change_staff_role`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE change_staff_role(
                IN StaffId BIGINT,
                IN updateStaffRole INT,
                IN memberUserId BIGINT,
                IN updateUserType INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN

            DECLARE EXIT HANDLER FOR SQLEXCEPTION
            BEGIN
                ROLLBACK;
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'STAFF_ROLE_UPDATION_FAILED.';
            END;

            -- Start transaction
            START TRANSACTION;

            -- Update staff role
            UPDATE organizer_staff_members 
            SET role = updateStaffRole 
            WHERE id = StaffId;

            -- Check if memberUserId is not NULL
            IF memberUserId IS NOT NULL THEN

                -- Change user type
                UPDATE users 
                SET user_type = updateUserType 
                WHERE id = memberUserId;

                -- Reset headers (delete session)
                DELETE FROM user_session 
                WHERE user_id = memberUserId;

            END IF;

            -- Commit the transaction
            COMMIT;

        END;`)
    });
};
