/**
 * create saprate procedure to update customer profile
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_customer_profile_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_customer_profile_details(
                IN firstName VARCHAR(30), 
                IN lastName VARCHAR(30), 
                IN email VARCHAR(100), 
                IN userImageRelativePath VARCHAR(550), 
                IN updatedAt DATETIME, 
                IN customerId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        UPDATE users SET 
            first_name = firstName, 
            last_name = lastName, 
            email = email, 
            user_image_relative_path = userImageRelativePath, 
            updated_at = updatedAt
        WHERE id = customerId;

        END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_customer_profile_details`)
};
