/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS save_content_page`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE save_content_page(
                IN pageContentValue LONGTEXT, 
                IN pageTypeValue VARCHAR(50), 
                IN createdByValue INT,
                IN appTypeValue INT,
                IN languageValue VARCHAR(20),
                IN createdAtValue DATETIME
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            
            INSERT INTO app_static_page_content 
            (
                page_type, 
                app_type, 
                language, 
                page_content, 
                created_at, 
                created_by, 
                status
            ) VALUES (
                pageTypeValue, 
                appTypeValue, 
                languageValue, 
                pageContentValue, 
                createdAtValue, 
                createdByValue, 
                1
            )`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE save_content_page`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE save_content_page(IN contentValue LONGTEXT, IN pageTypeValue VARCHAR(50), IN createdByValue INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER INSERT INTO app_static_page_content (page_content, page_type, created_by, status) VALUES (contentValue, pageTypeValue, createdByValue, 1)`);
    })
};
