/**
 * remove favouriteCount field
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_customer_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_customer_details(
                    IN customerIdValue INT
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                SELECT
                    users.id,
                    CONCAT(users.first_name, " ", users.last_name) AS name,
                    email,
                    user_image_relative_path AS image
                FROM
                    users
                WHERE
                    users.id = customerIdValue`
            );
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE get_customer_details`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_customer_details(IN customerIdValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER SELECT
        users.id,
        CONCAT(users.first_name, " ", users.last_name) AS name,
        email,
        user_image_relative_path AS image,
        COUNT(object_id) AS favouriteCount
    FROM
        users
    LEFT JOIN users_favourites ON users_favourites.user_id = customerIdValue AND users_favourites.object_type = 2
    WHERE
        users.id = customerIdValue`);
    });
};
