/**
 * store organization metrix in organization_matrix
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable("organization_matrix", function (table) {
        table.date('date').notNullable();
        table.specificType('organizationId', 'bigint(10) NOT NULL').notNullable().comment('FK->organization.id');
        table.foreign('organizationId').references('id').inTable('organization').onDelete('CASCADE').onUpdate('NO ACTION');
        table.string('matrixType', 20).notNullable();
        table.string('value', 10).notNullable();
    })
        .then(() => {
            // Use raw query to add a unique index on date, organizationId and matrixType
            return knex.raw('ALTER TABLE `organization_matrix` ADD UNIQUE `unique_organization_matrix` (`date`, `organizationId`, `matrixType`)')
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropTable("organization_matrix");
};
