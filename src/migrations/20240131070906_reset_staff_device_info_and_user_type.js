/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS reset_staff_device_info_and_user_type`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE reset_staff_device_info_and_user_type(
                IN userType INT, 
                IN userId INT

        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            UPDATE users 
            SET user_type = userType,
            device_id = null,
            device_token = null,
            device_type = null
            WHERE id = userId;
        END;`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE reset_staff_device_info_and_user_type`)
};
