/**
 * modification: due to shift language column in users table from user_session
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw((`DROP PROCEDURE IF EXISTS fetchRecipients`))
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetchRecipients(
                IN segmentNames TEXT,
                IN appType VARCHAR(50)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
    
            SELECT 
            sess.device_token as deviceToken,
            sess.user_id as userId,
            users.language,
            users.email,
            users.notification_enable as notificationEnable,
            useg.segment as segment

            FROM users_segments useg 
            INNER JOIN users on users.id=useg.userId 
            INNER JOIN user_session sess ON sess.user_id=users.id 
            WHERE FIND_IN_SET(useg.segment, segmentNames) > 0
                AND FIND_IN_SET(sess.app_type, appType) > 0
                AND users.status = 1 
                AND users.is_deleted = 0`
        );
    });

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw((`DROP PROCEDURE fetchRecipients`))
    .then(() => {
        return knex.raw(
            `CREATE PROCEDURE fetchRecipients(
                IN segmentNames TEXT,
                IN appType VARCHAR(50)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
    
            SELECT 
            sess.device_token as deviceToken,
            sess.user_id as userId,
            sess.language,
            users.email,
            users.notification_enable as notificationEnable,
            useg.segment as segment

            FROM users_segments useg 
            INNER JOIN users on users.id=useg.userId 
            INNER JOIN user_session sess ON sess.user_id=users.id 
            WHERE FIND_IN_SET(useg.segment, segmentNames) > 0
                AND FIND_IN_SET(sess.app_type, appType) > 0
                AND users.status = 1 
                AND users.is_deleted = 0`
        );
    });
};
