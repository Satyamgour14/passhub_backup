/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema
    .createTable("users_favourites", function (table) {
        table.specificType('id','int(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.specificType('user_id', 'bigint(10) NOT NULL').comment('FK->users.id');
        table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE').onUpdate('NO ACTION');
        table.tinyint('object_type', 1).comment("1:event, 2:organizer");
        table.specificType('object_id', 'bigint(10) NOT NULL').comment("event ID or organizer ID");
        table.dateTime('added_datetime').defaultTo(knex.fn.now());
    })
    .then(() => {
        return knex.raw('ALTER TABLE `users_favourites` ADD UNIQUE `users_favourites_idx` (`user_id`, `object_type`, `object_id`)')
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropSchema("users_favourites")
};
