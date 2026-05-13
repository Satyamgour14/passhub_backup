/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema
    .createTable("users_linked_accounts", function (table) {
        table.specificType('id', 'bigint(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.specificType('user_id', 'bigint(10) NOT NULL').comment('FK->users.id');
        table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE').onUpdate('NO ACTION');
        table.string("social_key", 200).notNullable();
        table.string("social_email", 50).defaultTo(null);
        table.tinyint("social_type", 1).notNullable().comment("1:google, 2:facebook");
        table.dateTime("created_on").defaultTo(knex.fn.now());
    });

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropSchema('users_linked_accounts');
};
