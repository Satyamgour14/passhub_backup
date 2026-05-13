/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS save_support`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE save_support(IN userIdValue INT, IN titleValue VARCHAR(50),IN descriptionValue VARCHAR(500), OUT return_id INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN INSERT INTO users_queries (user_id, query_type,title, description) VALUES (userIdValue,1,titleValue, descriptionValue); SET return_id = LAST_INSERT_ID(); END`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE save_support`);
};