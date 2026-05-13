/**
 * drop the device info columns
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .alterTable('users', function (table) {
            // Drop the columns
            table.dropColumn('device_id');
            table.dropColumn('device_token');
            table.dropColumn('device_type');
        });
};
/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema
        .alterTable('users', function (table) {
            // re-create dropped column
            table.string('device_id', 100).defaultTo(null).comment('unique device id');
            table.string('device_token', 200).defaultTo(null).comment('FCM token use from notification');
            table.tinyint('device_type', 1).defaultTo('1').comment("1:android, 2:ios");
        });
};
