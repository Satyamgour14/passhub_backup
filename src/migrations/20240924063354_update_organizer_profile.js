/**
 * update organizer profile and organization name
 * drop update_user_profile_details SP
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_organizer_profile`)
    .then(() => knex.raw(`DROP PROCEDURE IF EXISTS update_user_profile_details`))
    .then(() => {
        return knex.raw(`CREATE PROCEDURE update_organizer_profile(
                IN firstName VARCHAR(30), 
                IN lastName VARCHAR(30), 
                IN email VARCHAR(100), 
                IN address VARCHAR(300), 
                IN latitude DECIMAL(10,6), 
                IN longitude DECIMAL(10,6), 
                IN city VARCHAR(100), 
                IN state VARCHAR(100), 
                IN stateCode VARCHAR(10), 
                IN country VARCHAR(50), 
                IN postalCode VARCHAR(10), 
                IN phoneCountryCode VARCHAR(5),
                IN phoneDialCode VARCHAR(10), 
                IN phoneNumber VARCHAR(20), 
                IN bio VARCHAR(1000), 
                IN userImageRelativePath VARCHAR(550), 
                IN updatedAt DATETIME, 
                IN userId BIGINT,
                IN organizationName VARCHAR(50), 
                IN organizationId BIGINT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
            BEGIN
            
            DECLARE EXIT HANDLER FOR SQLEXCEPTION
            BEGIN
                ROLLBACK;
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'ORGANIZER_PROFILE_UPDATE_FAILED';
            END;

            -- Start the transaction
            START TRANSACTION;

                UPDATE users SET 
                    first_name = firstName, 
                    last_name = lastName, 
                    email = email, 
                    address = address, 
                    latitude = latitude, 
                    longitude = longitude, 
                    city = city,
                    state = state,
                    state_code = stateCode,
                    country = country,
                    postal_code = postalCode,
                    phone_country_code = phoneCountryCode,
                    phone_dial_code = phoneDialCode, 
                    phone_number = phoneNumber, 
                    bio = bio, 
                    user_image_relative_path = userImageRelativePath, 
                    updated_at = updatedAt
                WHERE id = userId;

                -- Update existing organization
                UPDATE organization 
                SET organization_name = organizationName 
                WHERE id = organizationId;

            -- Commit the transaction
            COMMIT;
            
        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE update_organizer_profile`)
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
