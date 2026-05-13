/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS change_staff_role`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE change_staff_role(
                IN staffRole INT,
                IN StaffId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            UPDATE organizer_staff_members 
            SET role = staffRole 
            WHERE id = StaffId;
        END;`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE change_staff_role`)
};
