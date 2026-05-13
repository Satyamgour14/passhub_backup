/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS set_favorite_status`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE set_favorite_status(IN userIdValue INT, IN objectIdValue INT, IN objectTypeValue INT, OUT return_id INT(11))
        BEGIN
        INSERT INTO users_favourites (user_id, object_id, object_type) 
        VALUES (userIdValue, objectIdValue, objectTypeValue);
        
        SET return_id = LAST_INSERT_ID();

        END`);
    })
};


/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw((`DROP PROCEDURE set_favorite_status`)
    )
};