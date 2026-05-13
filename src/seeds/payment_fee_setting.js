
/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function (knex) {
  await knex.raw('SET FOREIGN_KEY_CHECKS = 0');
  // truncate payment fee setting table 
  await knex('payment_fee_setting').truncate()
  await knex('payment_fee_setting').insert([
    { 
      domesticFeePercent: 2.9, 
      domesticFeeFlat: 0.30, 
      internationalFeePercent: 1.5,
      internationalFeeFlat: 0,
      perTicketAdminFee: 1.75, 
      adminFeePercent: 3.5,
      gatewayType: 1,
      gatewayName: "stripe"
    },
    { 
      domesticFeePercent: 2.5, 
      domesticFeeFlat: 0, 
      internationalFeePercent: 1,
      internationalFeeFlat: 0,
      perTicketAdminFee: 25, 
      adminFeePercent: 3.5,
      gatewayType: 2,
      gatewayName: "chapa"
    }
  ]);
  await knex.raw('SET FOREIGN_KEY_CHECKS = 1');
};
