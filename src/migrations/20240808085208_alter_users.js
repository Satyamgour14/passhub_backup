/**
 * make email field unique because we are not allow same email with othe user type
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .alterTable('users', function (table) {
            // Drop the existing index on the email column
            table.dropIndex('email', 'email_idx');
        })
        .then(() => {
            // Add a unique index on the email column
            return knex.raw('ALTER TABLE `users` ADD UNIQUE `email_unique` (`email`)');
        });
};
/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema
        .alterTable('users', function (table) {
            // Drop the unique index on the email column
            table.dropUnique('email', 'email_unique');
        })
        .then(() => {
            // Add the non-unique index back on the email column
            return knex.raw('ALTER TABLE `users` ADD INDEX `email_idx` (`email`)');
        });
};
