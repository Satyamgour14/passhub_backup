/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable("payment_fee_setting", function (table) {
        table.specificType('id', 'int(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.float('fee_percent', 3,2);
        table.float('fee_flat', 3,2);
        table.float('admin_fee_flat', 3,2);
        table.tinyint('gateway_type', 1).defaultTo(1).comment('1: Stripe, 2: chapa');
        table.dateTime('created_at').defaultTo(knex.fn.now());
        table.dateTime('updated_at').defaultTo(null);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropTable('payment_fee_setting'); // Replaced dropSchema with dropTable to drop the table
};