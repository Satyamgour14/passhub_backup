/**
 * Increase the legnth of deviceIdValue and deviceTokenValue params
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_admin_headers`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_admin_headers(
                IN deviceIdValue VARCHAR(100), 
                IN deviceTokenValue VARCHAR(200)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            update admin set device_token = '', device_id = '' where device_id = deviceIdValue or (device_token = deviceTokenValue)`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_admin_headers`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_admin_headers(IN deviceIdValue VARCHAR(10), IN deviceTokenValue VARCHAR(20)) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER update admin set device_token = '', device_id = '' where device_id = deviceIdValue or (device_token = deviceTokenValue)`);
        });
};
