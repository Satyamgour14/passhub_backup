/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable('user_session', function (table) {
        table.specificType('id', 'bigint(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.specificType('user_id', 'bigint(10) NOT NULL').comment('FK->users.id');
        table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE').onUpdate('NO ACTION');
        table.tinyint('app_type', 1).defaultTo('1').comment("1:customer, 2:organizer, 3:scanner");
        table.string('device_id', 100).defaultTo(null).comment('unique device id');
        table.string('device_token', 200).defaultTo(null).comment('FCM token use from notification');
        table.tinyint('device_type', 1).defaultTo(null).comment("1:android, 2:ios");
        table.datetime('logged_in_at').defaultTo(null);
    })
        .then(() => {
            return knex.raw('ALTER TABLE `user_session` ADD INDEX `app_type_idx` (`app_type`)')
                .then(() => {
                    return knex.raw('ALTER TABLE `user_session` ADD INDEX `device_id_idx` (`device_id`)')
                });
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropSchema('user_session');
};
