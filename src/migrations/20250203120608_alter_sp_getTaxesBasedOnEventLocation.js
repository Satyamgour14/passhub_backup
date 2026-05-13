/**
 * increase the length of inpute parameters 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getTaxesBasedOnEventLocation`)
    .then (() => {
        return knex.raw(`CREATE PROCEDURE getTaxesBasedOnEventLocation(
        IN countryCodeValue VARCHAR(50), 
        IN stateCodeValue VARCHAR(50) 
    )
    BEGIN
        SELECT taxType, taxPercent 
        FROM tax_configuration 
        WHERE countryCode = countryCodeValue 
        AND (stateCode = stateCodeValue 
            OR (stateCode = 'DEFAULT' AND NOT EXISTS (
                    SELECT 1 
                    FROM tax_configuration 
                    WHERE countryCode = countryCodeValue 
                    AND stateCode = stateCodeValue)));
    END;`);

    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS getTaxesBasedOnEventLocation`)
    .then (() => {
        return knex.raw(`CREATE PROCEDURE getTaxesBasedOnEventLocation(
        IN countryCodeValue VARCHAR(10), 
        IN stateCodeValue VARCHAR(10) 
    )
    BEGIN
        SELECT taxType, taxPercent 
        FROM tax_configuration 
        WHERE countryCode = countryCodeValue 
        AND (stateCode = stateCodeValue 
            OR (stateCode = 'DEFAULT' AND NOT EXISTS (
                    SELECT 1 
                    FROM tax_configuration 
                    WHERE countryCode = countryCodeValue 
                    AND stateCode = stateCodeValue)));
    END;`);

    });
  
};