
class serviceFeeProvider {
    constructor({ commonHelpers }) {
        this.commonHelpers = commonHelpers
    }


    // Load tax rates from the database into memory
    async calculateAppServiceFee(appServiceFeeDetails, paymentFeeSetting) {
        const { perTicketAdminFee, adminFeePercent } = paymentFeeSetting;
        const appServiceFeeFlatAmount = appServiceFeeDetails.totalTicketsQuantity * perTicketAdminFee;
        const appServiceFeePercentAmount = await this.commonHelpers.calculatePercentageValue(appServiceFeeDetails.subTotal, adminFeePercent);

        return { appServiceFeeFlatAmount, appServiceFeePercentAmount };
    }

}

module.exports = serviceFeeProvider;