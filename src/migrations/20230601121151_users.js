/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .createTable('users', function (table) {
            table.specificType('id', 'bigint(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.tinyint('user_type', 1).defaultTo('1').comment("1:customer, 2:organizer, 3:staff");
            table.string('first_name', 15);
            table.string('last_name', 15)
            table.string('email', 50).notNullable().comment('unique key');
            table.string('password', 100).defaultTo(null);
            table.tinyint('signup_type', 1).defaultTo('1').comment("1:normal, 2:social");
            table.string('user_image_relative_path', 100).defaultTo(null);
            table.string('device_id', 100).defaultTo(null).comment('unique device id');
            table.string('device_token', 200).defaultTo(null).comment('FCM token use from notification');
            table.tinyint('device_type', 1).defaultTo('1').comment("1:android, 2:ios");
            table.tinyint('notification_enable', 1).defaultTo('1').comment("1:enable, 2:disable");
            table.string('preferred_language', 10).defaultTo(null);
            table.tinyint('status', 1).defaultTo('1').comment("0:inactive, 1:active");
            table.datetime('created_at').defaultTo(knex.fn.now());
            table.datetime('updated_at').defaultTo(null);
            table.tinyint('is_deleted', 1).defaultTo('0').comment("0:no, 1:yes");
            table.datetime('deleted_at').defaultTo(null);
            table.string('forgot_pass_code', 10).defaultTo(null);
            table.string('stripe_customer_id', 100).defaultTo(null);
        })
        .then(() => {
            // Use raw query to add an index on email
            return knex.raw('ALTER TABLE `users` ADD INDEX `email_idx` (`email`)')
                .then(() => {
                    // Use raw query to add an index on user_type
                    return knex.raw('ALTER TABLE `users` ADD INDEX `user_type_idx` (`user_type`)');
                });
        });
};

exports.down = function (knex) {
    return knex.schema.dropTable('users');
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropSchema('users');
};
