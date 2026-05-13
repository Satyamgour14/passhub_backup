/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_content_page`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE set_content_page(
                IN pageContentValue LONGTEXT, 
                IN pageTypeValue VARCHAR(50), 
                IN updatedByValue INT, 
                IN appTypeValue INT,
                IN languageValue VARCHAR(20),
                IN updatedTimeValue DATETIME
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            
            UPDATE app_static_page_content 
            SET 
                page_content = pageContentValue, 
                updated_by = updatedByValue, 
                updated_at = updatedTimeValue
            WHERE page_type = pageTypeValue 
                AND app_type = appTypeValue
                AND language = languageValue`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE set_content_page`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE set_content_page(IN contentValue LONGTEXT, IN pageTypeValue VARCHAR(50), IN updatedByValue INT, IN updatedTimeValue DATETIME) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER UPDATE app_static_page_content SET page_content = contentValue, updated_by = updatedByValue, updated_at = updatedTimeValue WHERE page_type = pageTypeValue`);
    })
};
