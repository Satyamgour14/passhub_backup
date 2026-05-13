/**
 * correct the legnth of stateValue and stateCodeValue column
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS update_customers_location`)
        .then(() => {
            return knex.raw(
                `CREATE PROCEDURE update_customers_location(
                    IN addressValue VARCHAR(300), 
                    IN latitudeValue DECIMAL(11,8), 
                    IN longitudeValue DECIMAL(11,8), 
                    IN cityValue VARCHAR(50), 
                    IN stateValue VARCHAR(50), 
                    IN stateCodeValue VARCHAR(50), 
                    IN countryValue VARCHAR(50), 
                    IN postalCodeValue INT(10), 
                    IN updatedAtValue VARCHAR(20), 
                    IN userIdValue INT(11)
                ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                 
                UPDATE users 
                SET address = addressValue, 
                    latitude = latitudeValue, 
                    longitude = longitudeValue, 
                    city = cityValue, 
                    state = stateValue, 
                    state_code = stateCodeValue, 
                    country = countryValue, 
                    postal_code = postalCodeValue, 
                    updated_at = updatedAtValue 
                WHERE id = userIdValue 
                    AND is_deleted = 0 
                    AND status = 1`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_customers_location`)
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE update_customers_location(
                IN addressValue VARCHAR(300), 
                IN latitudeValue DECIMAL(11,8), 
                IN longitudeValue DECIMAL(11,8), 
                IN cityValue VARCHAR(50), 
                IN stateValue VARCHAR(100), 
                IN stateCodeValue VARCHAR(10), 
                IN countryValue VARCHAR(50), 
                IN postalCodeValue INT(10), 
                IN updatedAtValue VARCHAR(20), 
                IN userIdValue INT(11)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
             
            UPDATE users 
            SET address = addressValue, 
                latitude = latitudeValue, 
                longitude = longitudeValue, 
                city = cityValue, 
                state = stateValue, 
                state_code = stateCodeValue, 
                country = countryValue, 
                postal_code = postalCodeValue, 
                updated_at = updatedAtValue 
            WHERE id = userIdValue 
                AND is_deleted = 0 
                AND status = 1`
        );
    });
};