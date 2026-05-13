/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS signup_organizer`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE signup_organizer(
            IN addressValue VARCHAR(300), 
            IN cityValue VARCHAR(255), 
            IN countryValue VARCHAR(255), 
            IN deviceIdValue VARCHAR(255), 
            IN deviceTokenValue VARCHAR(255), 
            IN deviceTypeValue INT, 
            IN emailValue VARCHAR(255), 
            IN firstNameValue VARCHAR(255), 
            IN lastNameValue VARCHAR(255), 
            IN latitudeValue DECIMAL(10,6), 
            IN longitudeValue DECIMAL(10,6), 
            IN postalCodeValue VARCHAR(10), 
            IN signupTypeValue INT, 
            IN stateValue VARCHAR(255), 
            IN stateCodeValue VARCHAR(10), 
            IN userTypeValue INT, 
            IN createdAtValue DATETIME, 
            IN bioValue TEXT, 
            IN passwordValue VARCHAR(255), 
            IN phoneDialCodeValue VARCHAR(10), 
            IN phoneNumberValue VARCHAR(15), 
            IN userImageValue VARCHAR(550), 
            OUT return_id INT
        )
        BEGIN
            INSERT INTO users (
                address, city, country,
                device_id, device_token, device_type, email, first_name,
                last_name, latitude, longitude, postal_code, signup_type,
                state, state_code, user_type, created_at, bio, password, phone_dial_code,
                phone_number, user_image_relative_path
            ) VALUES (
                addressValue, cityValue, countryValue,
                deviceIdValue, deviceTokenValue, deviceTypeValue, emailValue, firstNameValue,
                lastNameValue, latitudeValue, longitudeValue, postalCodeValue, signupTypeValue,
                stateValue, stateCodeValue, userTypeValue, createdAtValue, bioValue, passwordValue, phoneDialCodeValue,
                phoneNumberValue, userImageValue
            );
        
            SET return_id = LAST_INSERT_ID();
        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE signup_organizer`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE signup_organizer(
            IN addressValue VARCHAR(255), 
            IN cityValue VARCHAR(255), 
            IN countryValue VARCHAR(255), 
            IN deviceIdValue VARCHAR(255), 
            IN deviceTokenValue VARCHAR(255), 
            IN deviceTypeValue INT, 
            IN emailValue VARCHAR(255), 
            IN firstNameValue VARCHAR(255), 
            IN lastNameValue VARCHAR(255), 
            IN latitudeValue DECIMAL(10,6), 
            IN longitudeValue DECIMAL(10,6), 
            IN postalCodeValue VARCHAR(10), 
            IN signupTypeValue INT, 
            IN stateValue VARCHAR(255), 
            IN stateCodeValue VARCHAR(10), 
            IN userTypeValue INT, 
            IN createdAtValue DATETIME, 
            IN bioValue TEXT, 
            IN passwordValue VARCHAR(255), 
            IN phoneDialCodeValue VARCHAR(10), 
            IN phoneNumberValue VARCHAR(15), 
            IN userImageValue VARCHAR(550), 
            OUT return_id INT
        )
        BEGIN
            INSERT INTO users (
                address, city, country,
                device_id, device_token, device_type, email, first_name,
                last_name, latitude, longitude, postal_code, signup_type,
                state, state_code, user_type, created_at, bio, password, phone_dial_code,
                phone_number, user_image_relative_path
            ) VALUES (
                addressValue, cityValue, countryValue,
                deviceIdValue, deviceTokenValue, deviceTypeValue, emailValue, firstNameValue,
                lastNameValue, latitudeValue, longitudeValue, postalCodeValue, signupTypeValue,
                stateValue, stateCodeValue, userTypeValue, createdAtValue, bioValue, passwordValue, phoneDialCodeValue,
                phoneNumberValue, userImageValue
            );
        
            SET return_id = LAST_INSERT_ID();
        END`)
    });
};
