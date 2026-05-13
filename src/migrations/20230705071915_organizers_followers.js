/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('organizers_followers', function (table) {
        table.specificType('id', 'int(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.specificType('organizer_id', 'bigint(10) NOT NULL').comment('FK->users.id');
        table.foreign('organizer_id').references('id').inTable('users').onDelete('CASCADE').onUpdate('NO ACTION');
        table.specificType('follower_id', 'bigint(10) NOT NULL').comment('FK->users.id');
        table.foreign('follower_id').references('id').inTable('users').onDelete('CASCADE').onUpdate('NO ACTION');
        table.dateTime("following_datetime").defaultTo(knex.fn.now());
    })
    .then(() => {
        // Use raw query to add a unique index on organizer_id and follower_id
        return knex.raw('ALTER TABLE `organizers_followers` ADD UNIQUE `organizers_follower_idx` (`organizer_id`, `follower_id`)')
    });
};

exports.down = function(knex) {
    return knex.schema.dropSchema("organizers_followers");
};
