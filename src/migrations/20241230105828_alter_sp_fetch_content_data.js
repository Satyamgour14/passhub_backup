/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_content_data`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_content_data(
                IN pageTypeValue VARCHAR(50),
                IN appTypeValue INT,
                IN languageValue VARCHAR(50)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
             
            SELECT page_content content 
            FROM app_static_page_content 
            WHERE page_type = pageTypeValue 
                AND app_type = appTypeValue
                AND language = languageValue
                AND status = 1`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE fetch_content_data`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_content_data(IN contentTypeValue VARCHAR(50)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER Select page_content content FROM app_static_page_content WHERE page_type = contentTypeValue AND status = 1`);
    })
};
