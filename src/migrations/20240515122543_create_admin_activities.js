/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS create_admin_activities`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE create_admin_activities(IN adminIdValue INT, IN objectTypeValue VARCHAR(100), IN objectIdValue INT, IN activityTypeValue VARCHAR(100), OUT return_id INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN INSERT INTO admin_activity (admin_user_id, object_type, object_id, activity_type) VALUES (adminIdValue, objectTypeValue, objectIdValue, activityTypeValue); SET return_id = LAST_INSERT_ID(); END`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE create_admin_activities`);
};
