/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_user_profile_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_user_profile_details(
                IN first_name VARCHAR(30), 
                IN last_name VARCHAR(30), 
                IN email VARCHAR(100), 
                IN user_image_relative_path VARCHAR(550), 
                IN address VARCHAR(300), 
                IN latitude DECIMAL(10,6), 
                IN longitude DECIMAL(10,6), 
                IN city VARCHAR(100), 
                IN state VARCHAR(100), 
                IN state_code VARCHAR(10), 
                IN country VARCHAR(50), 
                IN postal_code VARCHAR(10), 
                IN phone_dial_code VARCHAR(10), 
                IN phone_number VARCHAR(20), 
                IN bio VARCHAR(1000), 
                IN updated_at DATETIME, 
                IN phone_country_code VARCHAR(5),
                IN whereUserId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        UPDATE users SET 
            first_name = first_name, 
            last_name = last_name, 
            email = email, 
            user_image_relative_path = user_image_relative_path, 
            address = address, 
            latitude = latitude, 
            longitude = longitude, 
            city = city,
            state = state,
            state_code = state_code,
            country = country,
            postal_code = postal_code,
            phone_dial_code = phone_dial_code, 
            phone_number = phone_number, 
            bio = bio, 
            updated_at = updated_at,
            phone_country_code = phone_country_code
        WHERE id = whereUserId;

        END`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_user_profile_details`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE update_user_profile_details(
                IN first_name VARCHAR(30), 
                IN last_name VARCHAR(30), 
                IN email VARCHAR(100), 
                IN user_image_relative_path VARCHAR(550), 
                IN address VARCHAR(300), 
                IN latitude DECIMAL(10,6), 
                IN longitude DECIMAL(10,6), 
                IN city VARCHAR(100), 
                IN state VARCHAR(100), 
                IN state_code VARCHAR(10), 
                IN country VARCHAR(50), 
                IN postal_code VARCHAR(10), 
                IN phone_dial_code VARCHAR(10), 
                IN phone_number VARCHAR(20), 
                IN bio VARCHAR(1000), 
                IN updated_at DATETIME, 
                IN whereUserId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        UPDATE users SET 
            first_name = first_name, 
            last_name = last_name, 
            email = email, 
            user_image_relative_path = user_image_relative_path, 
            address = address, 
            latitude = latitude, 
            longitude = longitude, 
            city = city,
            state = state,
            state_code = state_code,
            country = country,
            postal_code = postal_code,
            phone_dial_code = phone_dial_code, 
            phone_number = phone_number, 
            bio = bio, 
            updated_at = updated_at
        WHERE id = whereUserId;

        END`)
    });
};
