/**
 * rename adminFeeFlat column to perTicketAdminFee
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("payment_fee_setting", function (table) {
        table.float('adminFeeFlat', 4,2).alter();
        table.renameColumn('adminFeeFlat', 'perTicketAdminFee');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
*/
exports.down = function (knex) {
    // rollbake table modification
    return knex.schema.alterTable("payment_fee_setting", function (table) {
        table.float('perTicketAdminFee', 3,2).alter();
        table.renameColumn('perTicketAdminFee', 'adminFeeFlat');
    });
};