const NodeCache = require("node-cache");
const cache = new NodeCache({ stdTTL: process.env.TAX_CONFIG_CACHE_EXPIRE_TIME });

class taxService {
    constructor({ CustomerBookingModel, commonHelpers }) {
        this.customerBookingModel = CustomerBookingModel;
        this.commonHelpers = commonHelpers;
    }


    // Load tax rates from the database into memory
    async getTaxRates(countryCode, stateCode) {

        const cachekey = `tax_config_${countryCode}_${stateCode}`;
        // look in the cache
        let taxRates = cache.get(cachekey);
        if (!taxRates) {
            taxRates = await this.customerBookingModel.getTaxesBasedOnEventLocation(countryCode, stateCode);
            // set value in cache
            cache.set(cachekey, taxRates);
        }

        return taxRates;
    }


    // Calculate tax based on amount, country, and region
    async calculateTax(reqTaxDetails) {
        const { amount, country, region } = reqTaxDetails;

        const taxEntries = await this.getTaxRates(country, region);
        if (!taxEntries || taxEntries.length === 0) {
            return { total_tax: 0, breakdown: [] };
        }

        let totalTax = 0;
        const breakdown = await Promise.all(
            taxEntries.map(async ({ taxType, taxPercent }) => {

                let taxAmount = await this.commonHelpers.calculatePercentageValue(amount, taxPercent);

                taxAmount = Math.ceil(taxAmount * 100) / 100;
                totalTax += taxAmount;

                return { taxType, taxPercent, taxAmount };
            })
        );

        return { total_tax: totalTax, breakdown };
    }

}

module.exports = taxService;