/**
 * marge stored procedure delete_staff_parmanently into delete_staff_member
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS delete_staff_member`)
    .then (() => knex.raw(`DROP PROCEDURE IF EXISTS delete_staff_parmanently`))
    .then(() => {
        return knex.raw(`CREATE PROCEDURE delete_staff_member(
            IN staffId INT,
            IN deletedAt DATETIME
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

        BEGIN
            DECLARE memberUserId INT DEFAULT NULL;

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
            IN staffMemberId INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
            
            BEGIN
                DELETE FROM organizer_staff_members WHERE id = staffMemberId;
            END`);
    });
};
