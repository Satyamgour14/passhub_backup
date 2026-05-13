/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("users_tickets", function (table) {
        table.specificType("scanned_by", "bigint(10)").defaultTo(null).comment("FK->users.id").after("is_scanned");;
        table.foreign("scanned_by").references("id").inTable("users").onDelete('CASCADE').onUpdate('NO ACTION');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('users_tickets', function (table) {
        table.dropForeign("scanned_by");
        table.dropColumn("scanned_by");
    });
};
