import { StatusCodes } from "http-status-codes";

/**
 * creating BaseModel object for access the database 
 */
class cardService {

    constructor({ logger, commonHelpers, paymentService }) {
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.paymentService = paymentService;
    }


    async verifyCardToken(token) {
        const cardVerify = await this.paymentService.verifyCardToken(token);

        // If the card will be valid
        if (!cardVerify.status) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CARD_VERIFICATION_FAILED");
        }
        return cardVerify;
    }


    /**
     * Add customer cards services.
     * @param {*} req 
     * @returns 
     */
    async addCustomerCards(req) {
        try {
            // Get card token.
            const token = req.body.card_token;

            // varify card token is valid or not
            const cardVerify = await this.verifyCardToken(token);

            // If the card will be valid
            if (cardVerify.status_code === StatusCodes.BAD_REQUEST) {
                return cardVerify;
            }

            // return success of bad request response
            return await this.paymentService.registerCardWithCustomer(req.user.user_id, token, cardVerify);

        } catch (error) {
            this.logger.error('Error in addCustomerCards:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Customer card list services.
     * @param {*} req 
     * @returns 
     */
    async customerCardsList(req) {
        try {
            const cardListArr = await this.paymentService.fetchCardList(req.user.user_id);
            
            const propertiesToKeep = ['id', 'object', 'brand', 'last4', 'exp_month', 'exp_year', 'isDefault'];
            await this.getSelectedProperties(cardListArr, propertiesToKeep);

            // encrypting card ids
            for (const card of cardListArr) {
                card.id = await this.commonHelpers.customEncrypt(card.id);
            }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', cardListArr);

        } catch (error) {
            this.logger.error('Error in customerCardsList:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
    * Function to remove unwanted elements from an object
    * @param {*} object
    * @param {*} selectedProperties
    * @returns object after deleted elements
    */
    async getSelectedProperties(object, selectedProperties) {
        for (const item of object) {
            for (const property in item) {
                if (!selectedProperties.includes(property)) {
                    delete item[property];
                }
            }
        }
    }

    /**
     * Delete customer card services.
     * @param {*} request 
     * @returns 
     */
    async deleteCustomerCards(req) {
        try {

            const result = await this.paymentService.verifyCustomerAndCardId(req.user, req.params);
            if (result.status_code === StatusCodes.BAD_REQUEST) {
                return result
            }

            // Deleting card from associated gateway
            const cardDeletedResult = await this.paymentService.deleteCard(result.customerGatwayId, result.decryptedCardId.decrypted);
            if (!cardDeletedResult.status) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_CARD_NOT_DELETED');
            }

            // Returning success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in deleteCustomerCards:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Update customer card services.
     * @param {*} req 
     * @returns 
     */
    async updateCustomerCards(req) {
        try {

            const result = await this.paymentService.verifyCustomerAndCardId(req.user, req.params);
            if (result.status_code === StatusCodes.BAD_REQUEST) {
                return result
            }

            // Get card token.
            const token = req.body.card_token;

            // varify card token is valid or not
            const cardVerify = await this.verifyCardToken(token);

            // If the card will be valid
            if (cardVerify.status_code === StatusCodes.BAD_REQUEST) {
                return cardVerify;
            }

            // Check if card details already exist or not.
            const cardExist = await this.paymentService.isCardExist(result.customerGatwayId, cardVerify.data.card.last4);
            if (!cardExist) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CARD_ALREADY_EXIST');
            }

            // Deleting card from associated gateway
            const cardDeletedResult = await this.paymentService.deleteCard(result.customerGatwayId, result.decryptedCardId.decrypted);

            if (!cardDeletedResult.status) {
                // Card not deleted response.
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_CARD_NOT_DELETED');
            }

            // Adding card
            const cardSavingResult = await this.paymentService.createCard(
                result.customerGatwayId,
                token
            );

            if (!cardSavingResult.status) {

                // Fail Response
                let res = {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: cardSavingResult.data.raw.message,
                    response: {},
                };
                return res;
            }

            // Successful Response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in updateCustomerCards:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

}

module.exports = cardService;