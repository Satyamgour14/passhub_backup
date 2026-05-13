/**
 * Modified the query to use EXISTS function
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS check_email_existence`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE check_email_existence(
            IN email VARCHAR(200)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 

        SELECT
        (
            (SELECT COUNT(1)
                FROM users
                WHERE users.email = email AND (users.user_type IN (2, 3) OR (users.user_type=1 AND (users.is_deleted=1 OR users.status=0)))
            ) +

            (SELECT COUNT(1) 
            FROM users_linked_accounts linkAcc 
            WHERE linkAcc.social_email = email AND 
                EXISTS (
                SELECT 1
                FROM users u
                WHERE u.id = linkAcc.user_id AND u.user_type != 1
                )
            ) +

            (SELECT COUNT(1) 
            FROM organizer_staff_members staff 
            WHERE staff.email = email)
            ) AS foundCount;`);
        });
    };

    /**
     * @param { import("knex").Knex } knex
     * @returns { Promise<void> }
    */
   exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE check_email_existence`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE check_email_existence(
            IN email VARCHAR(200)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 

        SELECT
        (
            (SELECT COUNT(1)
                FROM users
                WHERE users.email = email AND (users.user_type IN (2, 3) OR (users.user_type=1 AND (users.is_deleted=1 OR users.status=0)))
            ) +

            (SELECT COUNT(1) 
            FROM users_linked_accounts linkAcc 
            WHERE linkAcc.social_email = email AND 
                    (SELECT user_type 
                    FROM users 
                    WHERE id = linkAcc.user_id) != 1) +

            (SELECT COUNT(1) 
            FROM organizer_staff_members staff 
            WHERE staff.email = email)
            ) AS foundCount;`);
        });
};
