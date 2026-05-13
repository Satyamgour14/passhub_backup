/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('users', function (table) {
        table.tinyint('user_type', 1).defaultTo('1').comment("1:customer, 2:organizer, 3:scanner").alter();
        table.string('user_image_relative_path', 550).defaultTo(null).alter();
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('users', function (table) {
        table.tinyint('user_type', 1).defaultTo('1').comment("1:customer, 2:organizer, 3:staff").alter();
        table.string('user_image_relative_path', 100).defaultTo(null).alter();
      });
};
