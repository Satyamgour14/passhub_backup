import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
const taxTemplate = require('./../tax_templates/tax_templates.json');

class paymentService {

    constructor({ logger, commonHelpers, StripeLib, ChapaLib, AzureKeyVault, CustomerBookingModel, cardModel, taxService, serviceFeeProvider }) {
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.StripeLib = StripeLib;
        this.ChapaLib = ChapaLib;
        this.AzureKeyVault = AzureKeyVault;
        this.customerBookingModel = CustomerBookingModel;
        this.cardModel = cardModel;
        this.taxService = taxService;
        this.serviceFeeProvider = serviceFeeProvider;
    }


    /**
     * create payment intent
     * @param {*} intentObj 
     * @returns 
     */
    async createIntent(intentObj) {
        try {
            const { totalFinalAmount, currency, customerStripeId, sourceId } = intentObj;
            return await this.StripeLib.createIntent(
                totalFinalAmount,
                currency,
                customerStripeId,
                sourceId
            );

        } catch (error) {
            this.logger.error('Error in paymentService.createIntent:', error);
            return { status: false };
        }
    }


    /**
     * retrive card details
     * @param {*} token 
     * @returns 
     */
    async verifyCardToken(token) {
        try {
            return await this.StripeLib.verifyCardToken(token);

        } catch (error) {
            this.logger.error('Error in paymentService.verifyCardToken:', error);
            return { status: false };
        }
    }


    /**
     * checking card belong to customer
     * @param {*} stripeCustomerId 
     * @param {*} customerCardId 
     * @returns 
     */
    async validateCardBelongsToUser(stripeCustomerId, customerCardId) {
        try {
            return await this.StripeLib.validateCardBelongsToUser(stripeCustomerId, customerCardId);

        } catch (error) {
            this.logger.error('Error in paymentService.validateCardBelongsToUser:', error);
            return { status: false };
        }
    }


    /**
     * create user on stripe
     * @param {*} userEmail 
     * @returns 
     */
    async createCustomer(userEmail) {
        try {
            return await this.StripeLib.createCustomer(userEmail);

        } catch (error) {
            this.logger.error('Error in paymentService.createCustomer:', error);
            return { status: false };
        }
    }


    /**
     * checking card existance
     * @param {*} stripeCustomerId 
     * @param {*} cardLast4 
     * @returns 
     */
    async isCardExist(stripeCustomerId, cardLast4) {
        try {
            return await this.StripeLib.isCardExist(stripeCustomerId, cardLast4);

        } catch (error) {
            this.logger.error('Error in paymentService.isCardExist:', error);
            return { status: false };
        }
    }


    /**
     * add card
     * @param {*} stripeCustomerId 
     * @param {*} cardToken 
     * @returns 
     */
    async createCard(stripeCustomerId, cardToken) {
        try {
            return await this.StripeLib.createCard(stripeCustomerId, cardToken);

        } catch (error) {
            this.logger.error('Error in paymentService.createCard:', error);
            return { status: false };
        }
    }


    /**
     * retrive card details
     * @param {*} stripeCustomerId 
     * @returns 
     */
    async retriveCards(stripeCustomerId) {
        try {
            return await this.StripeLib.retriveCards(stripeCustomerId);

        } catch (error) {
            this.logger.error('Error in paymentService.retriveCards:', error);
            return { status: false };
        }
    }


    /**
     * delete card from stripe
     * @param {*} stripeCustomerId 
     * @param {*} customerCardId 
     * @returns 
     */
    async deleteCard(stripeCustomerId, customerCardId) {
        try {
            return await this.StripeLib.deleteCard(stripeCustomerId, customerCardId);

        } catch (error) {
            this.logger.error('Error in paymentService.deleteCard:', error);
            return { status: false };
        }
    }


    /**
     * initalize transaction on chapa
     * @param {*} initilizeData data to be initiliaze
     * @returns 
     */
    async initializeTransactionOnChapa(initilizeData) {
        try {
            return await this.ChapaLib.initializeTransaction(initilizeData);

        } catch (error) {
            this.logger.error('Error in paymentService.initializeTransactionOnChapa:', error);
            return { status: false };
        }
    }


    /**
     * verify transaction 
     * @param {*} transactionReferenceId 
     * @returns 
     */
    async verifyPayment(transactionReferenceId) {
        try {
            const verifyResult = await this.ChapaLib.verifyPayment(transactionReferenceId);
            if (!verifyResult.status) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CHAPA_PAYMENT_VARIFICATION_FAILED');
            }

            return verifyResult;

        } catch (error) {
            this.logger.error('Error in paymentService.verifyPayment:', error);
            return { status: false };
        }
    }


    // calculate total amount
    async calculateTotalAmount(calculationDetails) {

        const { ticketPrice, taxOnTicketPrice, gatewayPercentFee, gatewayFixedFee, totalServiceFeeAmount, taxOnServiceFeeAmount } = calculationDetails;

        // calculate the amount on which gateway charges will be applied
        const totalBeforeGatewayFee = ticketPrice + taxOnTicketPrice + totalServiceFeeAmount + taxOnServiceFeeAmount;

        // calculate final amount and processing fee
        const gatewayRate = gatewayPercentFee / 100,
            finalAmountWithoutRound = (totalBeforeGatewayFee + gatewayFixedFee) / (1 - gatewayRate),
            finalAmount = Math.ceil(finalAmountWithoutRound * 100) / 100,
            gatewayProcessingFee = finalAmountWithoutRound - totalBeforeGatewayFee,
            processingFee = Math.ceil((gatewayProcessingFee + totalServiceFeeAmount + taxOnServiceFeeAmount) * 100) / 100,
            processingFeeBreakdown = {
                'gatewayProcessingFee': Math.ceil(gatewayProcessingFee * 100)/100, 
                'serviceFee': totalServiceFeeAmount, 
                'taxOnServiceFee': taxOnServiceFeeAmount
            };

        return {
            processingFee,
            finalAmount,
            processingFeeBreakdown
        };
    }


    // get tax title in user's language
    async getTaxTitle(taxBreakdown, userLanguage) {
        taxBreakdown.forEach(tax => {
            const taxInfo = taxTemplate[tax.taxType];
            if (taxInfo) {
                const taxTitle = taxInfo.title[userLanguage] || taxInfo.title[commonConstants.ALLOWED_LANGUAGES[0]];
                tax.taxTitle = taxTitle;
            }
        });
    }

    async getPaymentBreakdown(paymentQuery, gatewayType) {
        try {
            //decripting the incoming encrypted ids
            paymentQuery.eventId = await this.commonHelpers.decrypt(paymentQuery.eventId);
            let bookingIdDecrypt = await this.commonHelpers.customDecrypt(paymentQuery.bookingId);

            if (!bookingIdDecrypt.status) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_BOOKING_ID');
            }
            paymentQuery.bookingId = bookingIdDecrypt.decrypted;

            // checking is free event
            const eventDetails = await this.customerBookingModel.fetchEventDetails(paymentQuery.eventId);
            if (!eventDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_NOT_FOUND');
            }

            // Fetch subtotal
            const getBookingData = await this.customerBookingModel.getTotalBookingAmount(paymentQuery);
            const subTotal = getBookingData.total_amount || 0;

            if (eventDetails.event_type === commonConstants.EVENT.TYPE.FREE || subTotal === 0) {
                return {
                    'subtotal': 0,
                    'processingFee': 0,
                    'processingFeeBreakdown': {
                        'serviceFee': 0,
                        'taxOnServiceFee': 0,
                        'gatewayProcessingFee': 0
                    },
                    'taxes': [],
                    'total': 0
                }
            }

            // Set default transaction type domestic
            let isInternationalPayment = false;

            //check if select card is domestic or international
            if (gatewayType == commonConstants.PAYMENT_METHOD.STRIPE && paymentQuery.cardId) {
                // Fetching user data for getting stripe_customer_id.
                const userData = await this.cardModel.isValidCardUser(paymentQuery.userId);

                if (userData.stripe_customer_id) {
                    const stripeCardId = await this.commonHelpers.customDecrypt(paymentQuery.cardId);
                    if (!stripeCardId.status) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_CARD_ID');
                    }

                    // fetch card details
                    const cardVerify = await this.StripeLib.getCardDetails(userData.stripe_customer_id, stripeCardId.decrypted);

                    // cheking is international payment
                    if (cardVerify.data.country != process.env.STRIPE_BUSINESS_COUNTRY) {
                        isInternationalPayment = true
                    }
                }
            }

            // Fetch payment fee settings based on the gateway type
            const paymentFeeSetting = await this.customerBookingModel.fetchPaymentFee(gatewayType);
            const { domesticFeePercent, domesticFeeFlat, internationalFeePercent, internationalFeeFlat } = paymentFeeSetting;

            // set flat & percent fee
            const gatewayPercentFee = isInternationalPayment ? internationalFeePercent : domesticFeePercent;
            const gatewayFlatFee = isInternationalPayment ? internationalFeeFlat : domesticFeeFlat;

            // Calculate the app service fee on ticket price
            const appServiceFeeDetails = {
                'subTotal': subTotal,
                'eventId': eventDetails.id,
                'organizerId': eventDetails.organizer_id,
                'bookingId': paymentQuery.bookingId,
                'totalTicketsQuantity': getBookingData.totalQuantity,
            }
            const appServiceFeeResult = await this.serviceFeeProvider.calculateAppServiceFee(appServiceFeeDetails, paymentFeeSetting);
            const { appServiceFeeFlatAmount, appServiceFeePercentAmount } = appServiceFeeResult;

            // Calculate tax on the ticket price
            const ticketTaxDetails = {
                amount: subTotal,
                country: eventDetails.countryCode,
                region: eventDetails.stateCode
            };
            // Calculate vat/sales TAX on ticket price
            const ticketTaxResult = await this.taxService.calculateTax(ticketTaxDetails);
            await this.getTaxTitle(ticketTaxResult.breakdown, paymentQuery.userLanguage);

            const taxOnTicketPrice = ticketTaxResult.total_tax;
            const taxes = ticketTaxResult.breakdown;

            // Calculate vat/sales TAX on service tax
            const totalServiceFeeAmount = appServiceFeeFlatAmount + appServiceFeePercentAmount;
            const serviceFeeTaxDetails = {
                'amount': totalServiceFeeAmount,
                'country': eventDetails.countryCode,
                'region': eventDetails.stateCode
            }
            const serviceFeeTaxResult = await this.taxService.calculateTax(serviceFeeTaxDetails);
            const taxOnServiceFeeAmount = serviceFeeTaxResult.total_tax;

            // Calculate gateway fee and final amount
            const calculationDetails = {
                'ticketPrice': subTotal,
                'taxOnTicketPrice': taxOnTicketPrice,
                'gatewayFixedFee': gatewayFlatFee,
                'gatewayPercentFee': gatewayPercentFee,
                'totalServiceFeeAmount': totalServiceFeeAmount,
                'taxOnServiceFeeAmount': taxOnServiceFeeAmount
            }
            const calculationResult = await this.calculateTotalAmount(calculationDetails);

            return {
                'subtotal': subTotal,
                'processingFee': calculationResult.processingFee,
                'processingFeeBreakdown': calculationResult.processingFeeBreakdown,
                taxes,
                'total': calculationResult.finalAmount
            }

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }


    async initiatePayment(requestData, userData, getPendingTickets) {

        const paymentQuery = {
            userId: userData.user_id,
            eventId: requestData.event_id,
            bookingId: requestData.booking_id,
            userLanguage: userData.language
        }

        // set card id for stripe 
        if (requestData.payment_method === commonConstants.PAYMENT_METHOD.STRIPE && requestData.payment_source_id) {
            paymentQuery.cardId = requestData.payment_source_id;
        }

        // get payment breakdown
        const paymentBreakdown = await this.getPaymentBreakdown(paymentQuery, requestData.payment_method);
        if (paymentBreakdown.status_code === StatusCodes.BAD_REQUEST) {
            return paymentBreakdown;
        }

        let responseData = {};
        if (requestData.payment_method === commonConstants.PAYMENT_METHOD.STRIPE) {

            const stripeMaxPaymentAmount = await this.AzureKeyVault.getKeyVaultValue(commonConstants.STRIPE.MAX_PAYMENT_AMOUNT);

            if (paymentBreakdown.total > stripeMaxPaymentAmount) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "STRIPE_MAX_PAYMENT_AMOUNT")
            }

            // Fetching user data to get stripe customer id.
            const customerData = await this.customerBookingModel.isValidCardUser(userData.user_id);
            if (!customerData.stripe_customer_id) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CARD_NOT_FOUND");
            }

            requestData.payment_source_id = await this.commonHelpers.customDecrypt(requestData.payment_source_id);

            // prepare params for create payment intent
            const intentObj = {
                'totalFinalAmount': paymentBreakdown.total,
                'currency': commonConstants.CURRENCY_USD,
                'customerStripeId': customerData.stripe_customer_id,
                'sourceId': requestData.payment_source_id.decrypted
            }

            // calling createIntent fun to create intent & receive intant id
            let returnResponse = await this.createIntent(intentObj);

            // return response if payment intent creation failed
            if (!returnResponse.status) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "INTENT_CREATION_FAILED");
            }

            // prepare response data for stripe
            responseData = {
                intent_id: returnResponse.data.id,
                client_secret: returnResponse.data.client_secret,
                status: returnResponse.data.status
            }

        } else if (requestData.payment_method === commonConstants.PAYMENT_METHOD.CHAPA) {

            const chapaMaxPaymentAmount = await this.AzureKeyVault.getKeyVaultValue(commonConstants.CHAPA.MAX_PAYMENT_AMOUNT);

            if (paymentBreakdown.total > chapaMaxPaymentAmount) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CHAPA_MAX_PAYMENT_AMOUNT")
            }

            // fetch user details
            const userDetails = await this.customerBookingModel.fetchCustomerProfileDetails(userData.user_id);

            // encrypt ID's
            const userId = this.commonHelpers.encrypt(userData.user_id);
            const eventId = this.commonHelpers.encrypt(getPendingTickets.event_id);

            // prepare initilize data object
            const initilizeData = {
                first_name: userDetails.first_name,
                last_name: userDetails.last_name,
                email: userDetails.email,
                currency: commonConstants.CURRENCY_ETB,
                amount: paymentBreakdown.total,
                phone_number: null,
                meta: {
                    user_id: userId,
                    event_id: eventId,
                    booking_id: requestData.booking_id,
                    payment_method: commonConstants.PAYMENT_METHOD.CHAPA,
                    language: userData.language
                }
            }

            const chapaResponse = await this.initializeTransactionOnChapa(initilizeData);
            if (!chapaResponse.status) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "TRANSACTION_INITIALIZETION_FAILED")
            }

            //set response data 
            responseData = {
                checkoutUrl: chapaResponse.data.data.checkout_url
            }

        }
        return responseData;
    }


    async retrivePaymentIntentAndPaymentBreakdown(requestData, userData) {

        let paymentBreakdown = null;

        if (requestData.payment_method === commonConstants.PAYMENT_METHOD.STRIPE) {

            // checking payment token (intentId) already used
            let isTokenUsed = await this.customerBookingModel.isPaymentIntentIdExist(requestData.payment_token);
            // return response if intent id exist
            if (isTokenUsed) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "INTENT_ID_ALREADY_USED");
            }

            // retrive payment intent
            const retrivedIntentDetails = await this.StripeLib.retrivePaymentIntents(requestData.payment_token);
            if (!retrivedIntentDetails.status) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "INVALID_INTENT_ID");
            }

            // get card id from retrive intent response and encrypt it
            const encryptedCardId = await this.commonHelpers.customEncrypt(retrivedIntentDetails.data.payment_method);

            const paymentQuery = {
                'userId': userData.user_id,
                'eventId': requestData.event_id,
                'cardId': encryptedCardId,
                'bookingId': requestData.booking_id,
                'userLanguage': userData.language
            }

            // get payment breakdown
            paymentBreakdown = await this.getPaymentBreakdown(paymentQuery, requestData.payment_method);
            if (paymentBreakdown.status_code === StatusCodes.BAD_REQUEST) {
                return paymentBreakdown;
            }

            // converting cent to doller
            const amountFromStripe = (retrivedIntentDetails.data.amount / 100);

            // checking valid amount
            if (amountFromStripe !== paymentBreakdown.total) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "INVALID_TOTAL_AMOUNT");
            }

            // Check if payment confirmed or not.
            if (retrivedIntentDetails.data.status != commonConstants.PAYMENT_STATUS_SUCCEEDED) {
                // If payment not confirmed then return from here
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "PAYMENT_NOT_CONFIRMED");
            }

        } else if(requestData.payment_method === commonConstants.EVENT.TYPE.FREE) {

            const paymentQuery = {
                'userId': userData.user_id,
                'eventId': requestData.event_id,
                'bookingId': requestData.booking_id,
                'userLanguage': userData.language
            }

            // get payment breakdown
            paymentBreakdown = await this.getPaymentBreakdown(paymentQuery, requestData.payment_method);
            if (paymentBreakdown.status_code === StatusCodes.BAD_REQUEST) {
                return paymentBreakdown;
            }

        } else {
            // return if invalid payment method
            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "AJV_INVALID_PAYMENT_METHOD");
        }

        // return object 
        return {
            'paymentBreakdown': paymentBreakdown
        }
    }


    async registerCardWithCustomer(userId, cardToken, cardVerify) {
        // Fetching user data for getting customer stripe id.
        const userData = await this.cardModel.isValidCardUser(userId);
        if (!userData) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "ACCONUT_NOT_FOUND");
        }

        let stripeCustomerId = userData.stripe_customer_id;

        if (!stripeCustomerId) {
            // stripe customer create start
            const customerStripeId = await this.StripeLib.createCustomer(userData.email);

            if (customerStripeId.id) {
                await this.cardModel.updateStripeId(userId, customerStripeId.id);
                stripeCustomerId = customerStripeId.id;
            }
        }

        // Check if card details already exist or not.
        const cardExist = await this.isCardExist(stripeCustomerId, cardVerify.data.card.last4);
        if (!cardExist) {
            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CARD_ALREADY_EXIST')
        }

        // Adding card
        const cardSavingStatus = await this.createCard(stripeCustomerId, cardToken);
        if (!cardSavingStatus.status) {
            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, cardSavingStatus.data.raw.message);
        }

        // return success response
        return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
    }


    async verifyCustomerAndCardId(userData, reqParams) {
        // Fetching user data for getting stripe_customer_id.
        const getUserData = await this.cardModel.isValidCardUser(userData.user_id);

        // assign stripe_customer_id in the variable
        const stripeCustomerId = getUserData.stripe_customer_id;

        // Decrypting card id
        const decryptedCardId = await this.commonHelpers.customDecrypt(reqParams.card_id);
        if (!decryptedCardId.status) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_CARD_ID');
        }

        // Check if provided card id is blongs to the user or not.
        const isBelongs = await this.validateCardBelongsToUser(stripeCustomerId, decryptedCardId.decrypted);

        // Set response if card id don't belongs to the user
        if (!isBelongs) {
            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_CARD_ID');
        }

        return {
            'customerGatwayId': stripeCustomerId,
            'decryptedCardId': decryptedCardId
        }
    }


    async fetchCardList(userId) {
        // Fetching user data for getting stripe_customer_id.
        const userData = await this.cardModel.isValidCardUser(userId);

        let cardListArray = [];
        if (userData.stripe_customer_id) {

            const getCardList = await this.retriveCards(userData.stripe_customer_id);

            if (getCardList.status) {
                cardListArray = getCardList.data;
            }
        }
        return cardListArray;
    }

}



module.exports = paymentService;