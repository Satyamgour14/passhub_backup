/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema
    .createTable('organizer_staff_members', function (table) {
        table.increments('id').primary().comment('primary key');
        table.specificType('main_organizer_id', "bigint(10)").defaultTo(null).comment('FK->users.id');
        table.foreign('main_organizer_id').references('id').inTable('users')
        table.string('unique_record_id', 50).notNullable();
        table.string('name', 30).notNullable();
        table.string('email', 50).notNullable();
        table.tinyint('role', 1).notNullable().comment('1:scanner_user, 2:event_manager, 3:organizer')
        table.string('image_relative_path', 100).defaultTo(null);
        table.specificType('member_user_id', "bigint(10)").defaultTo(null).comment('FK->users.id');
        table.foreign('member_user_id').references('id').inTable('users')
        table.specificType('created_by', "bigint(10)").notNullable().comment('FK->users.id');
        table.foreign('created_by').references('id').inTable('users')
        table.dateTime('created_at').defaultTo(knex.fn.now());
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropSchema('organizer_staff_members');
};
