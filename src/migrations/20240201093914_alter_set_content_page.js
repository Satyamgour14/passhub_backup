/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_content_page`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE set_content_page(IN contentValue LONGTEXT, IN pageTypeValue VARCHAR(50), IN updatedByValue INT, IN updatedTimeValue DATETIME) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER UPDATE app_static_page_content SET page_content = contentValue, updated_by = updatedByValue, updated_at = updatedTimeValue WHERE page_type = pageTypeValue`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE set_content_page`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE set_content_page(IN pageTypeValue VARCHAR(50), IN contentValue LONGTEXT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER UPDATE app_static_page_content SET page_content = contentValue WHERE page_type = pageTypeValue;`);
    })
};
