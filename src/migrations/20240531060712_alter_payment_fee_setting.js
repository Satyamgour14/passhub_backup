/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable("payment_fee_setting", function (table) {
        table.float('internationalFeePercent', 3, 2).after('fee_flat');
        table.float('internationalFeeFlat', 3, 2).after('internationalFeePercent');
        table.renameColumn('fee_percent', 'domesticFeePercent');
        table.renameColumn('fee_flat', 'domesticFeeFlat');
        table.renameColumn('admin_fee_flat', 'adminFeeFlat');
        table.renameColumn('gateway_type', 'gatewayType');
        table.dropColumn('created_at');
        table.dropColumn('updated_at');
    }).then(function () {
        return knex.schema.alterTable("payment_fee_setting", function (table) {
            table.tinyint('gatewayType').comment('1: Stripe, 2: Chapa').alter();
            table.dateTime('createdAt').defaultTo(knex.fn.now());
            table.dateTime('updatedAt').defaultTo(null);
        })
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    // rollbake table modification
    return knex.schema.alterTable("payment_fee_setting", function (table) {
        table.renameColumn('createdAt', 'created_at');
        table.renameColumn('updatedAt', 'updated_at');
        table.renameColumn('domesticFeePercent', 'fee_percent');
        table.renameColumn('domesticFeeFlat', 'fee_flat');
        table.renameColumn('adminFeeFlat', 'admin_fee_flat');
        table.renameColumn('gatewayType', 'gateway_type');
        table.dropColumn('internationalFeePercent');
        table.dropColumn('internationalFeeFlat');
    });
};