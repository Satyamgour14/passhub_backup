/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('admin_user_linked_accounts', function(table) {
        table.specificType('id', 'int(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.specificType('admin_id', 'int(10) NOT NULL').comment('FK->admin.id');
        table.foreign('admin_id').references('id').inTable('admin').onDelete('CASCADE').onUpdate('NO ACTION');
        table.string('social_key', 200).notNullable();
        table.string('social_email', 50).defaultTo(null);
        table.tinyint('social_type').notNullable().comment('1:google, 2:facebook');
        table.datetime('created_on').notNullable().defaultTo(knex.fn.now());
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable('admin_user_linked_accounts');
};
