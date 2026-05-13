import BaseModel from '~/models/BaseModel'

class CustomerCardModel extends BaseModel {

    constructor() {
        super();
    }

    /**
     * Check is valid card user.
     * @param {*} userIdValue 
     * @returns 
     */
    async isValidCardUser(userIdValue) {
        return await this.fetchSingleResult('is_valid_card_user(?)', [userIdValue]);
    }

    /**
     * Update customer card id.
     * @param {*} userIdValue 
     * @param {*} stripeIdValue 
     * @returns 
     */
    async updateStripeId(userIdValue, stripeIdValue) {
        const result = await this.executeProcedure('update_stripe_id(?,?)', [userIdValue, stripeIdValue]);

        // return true if opration run successfully
        return result[0].affectedRows > 0;
    }
}

module.exports = CustomerCardModel;