/**
 * drop laguage column now store in users table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("user_session", function (table) {
        table.dropColumn("language");
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
*/
exports.down = function (knex) {
    return knex.schema.alterTable('user_session', function (table) {
        table.string('language', 20).defaultTo(null).comment('en:english, am:amharic').after('device_type');
    });
};
