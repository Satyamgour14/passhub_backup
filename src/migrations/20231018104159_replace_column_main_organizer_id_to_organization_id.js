/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw('ALTER TABLE `organizer_staff_members` DROP FOREIGN KEY `organizer_staff_members_main_organizer_id_foreign`')
    .then(function() {
        return knex.schema.alterTable('organizer_staff_members', function (table) {
            table.dropColumn('main_organizer_id');
            table.specificType('organization_id', 'bigint(10)').notNullable().comment('FK->organization.id').after('id');
        });
    })
    .then(function() {
        return knex.schema.alterTable('organizer_staff_members', function (table) {
            table.foreign('organization_id').references('id').inTable('organization');
        });
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.alterTable('organizer_staff_members', function (table) {
        table.dropColumn('organization_id');
    });
};
