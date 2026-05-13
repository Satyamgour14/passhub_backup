/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS delete_staff_member`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE delete_staff_member(
            IN staffMemberId INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
            
            BEGIN
                DELETE FROM organizer_staff_members WHERE id = staffMemberId;
            END`);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE delete_staff_member`)
};
