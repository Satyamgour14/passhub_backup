/**
 * Modified the query to avoid the unnecessary joins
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
            WHERE users.email = email AND users.user_type IN (2, 3)) +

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

        SELECT (IF(users.email IS NULL, 0, 1) + IF(social_email IS NULL, 0, 1) + IF(staff.email IS NULL, 0, 1)) AS foundCount
        FROM users
        LEFT JOIN users_linked_accounts linkAcc ON social_email = email AND (select userLink.user_type from users userLink where userLink.id = linkAcc.user_id)!=1

        LEFT JOIN organizer_staff_members staff ON staff.email = email
        WHERE
        (users.email = email
            OR linkAcc.social_email IS NOT NULL
            OR staff.email IS NOT NULL)
            AND (users.user_type IN (2,3)
            OR users.email IS NULL)
        LIMIT 1;`);
        });
};
