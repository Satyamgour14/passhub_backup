/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema
        .createTable('organizer_details', function (table) {
            table.specificType('id', 'bigint(10) NOT NULL AUTO_INCREMENT').primary().comment('primary key');
            table.specificType('organizer_id', 'bigint(10) NOT NULL').comment('FK->users.id');
            table.foreign('organizer_id').references('id').inTable('users').onDelete('CASCADE').onUpdate('NO ACTION');
            table.specificType('phone_dial_code', 'char(5)').notNullable();
            table.string('phone_number', 20).notNullable();
            table.string('address', 255).collate('utf8mb4_general_ci').notNullable();
            table.string('organization_name', 50).collate('utf8mb4_general_ci').notNullable();
            table.string('bio', 1000).collate('utf8mb4_general_ci').nullable().defaultTo(null);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropSchema('organizer_details');
};
