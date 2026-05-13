import path from "path";
import { LocalStorage } from "node-localstorage";
import responseCodeConstant from '~/constants/responseCodeConstant';
import commonConstants from '~/constants/commonConstants';

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse;

// import the dependency
const container = require('~/dependency'),
    paymentService = container.resolve("paymentService"),
    customerBookingModel = container.resolve("CustomerBookingModel"),
    cardModel = container.resolve("cardModel"),
    StripeLib = container.resolve("StripeLib"),
    ChapaLib = container.resolve("ChapaLib"),
    AzureKeyVault = container.resolve("AzureKeyVault"),
    commonHelpers = container.resolve("commonHelpers"),
    serviceFeeProvider = container.resolve("serviceFeeProvider"),
    taxService = container.resolve("taxService");

jest.mock('../../../../../modules/v1/customer_booking/models/CustomerBookingModel');
jest.mock('../../../../../modules/v1/customerCards/models/CardModel');
jest.mock('../../../../../libraries/StripeLib');
jest.mock('../../../../../libraries/ChapaLib');
jest.mock('../../../../../libraries/AzureKeyVault');
jest.mock('../../../../../helpers/commonHelpers');
jest.mock('../../../../../services/serviceFeeProvider');
jest.mock('../../../../../services/taxService');

const stripeCustomerId = 'cus_TestRge0J6uxS7QK4Y',
    customerCardId = 'testCardId123',
    cardToken = 'TestCardToken123',
    paymentQuery = {
        'userId': 'lejRej',
        'eventId': 'kazYeJ',
        'bookingId': 'customEcryptBookingId123',
        'cardId': customerCardId
    },
    createIntentRes = {
        "intent_id": "pi_3Oc2boGn0yyhnUzN17p44KMb",
        "client_secret": "pi_3Oc2boGn0yyhnUzN17p44KMb_secret_tUuOsOmqboQyhhwzoK1h0RvVe",
        "status": "requires_payment_method"
    },
    salesTax = [{ taxType: 'sales', taxPercent: 4, taxAmount: 4.12 }];
let paymentBreakdownResponse;

describe('unit testing for paymentService/createIntent', () => {
    const intentObj = {
        totalFinalAmount: 100,
        currency: commonConstants.CURRENCY_USD,
        customerStripeId: stripeCustomerId,
        sourceId: 'encryptedSourceId123'
    };

    it('should return IntentID', async () => {
        await StripeLib.createIntent.mockResolvedValue(createIntentRes);
        const result = await paymentService.createIntent(intentObj);
        expect(result).toHaveProperty('intent_id');
        expect(result).toHaveProperty('client_secret');
        expect(result).toHaveProperty('status');
    });

    it('should return status false when unexpected error occurred', async () => {
        await StripeLib.createIntent.mockRejectedValue(new Error('Unexpected Error Occurred'));
        const result = await paymentService.createIntent(intentObj);
        expect(result.status).toBe(false);
    });
});

describe('unit testing for paymentService/verifyCardToken', () => {
    it('handle response when card verify successfully', async () => {
        await StripeLib.verifyCardToken.mockResolvedValue({ status: true });
        const result = await paymentService.verifyCardToken(cardToken);
        expect(result.status).toBe(true);
    });

    it('should return status false when unexpected error occurred', async () => {
        await StripeLib.verifyCardToken.mockRejectedValue(new Error('Unexpected Error Occurred'));
        const result = await paymentService.verifyCardToken(cardToken);
        expect(result.status).toBe(false);
    });
});

describe('unit testing for paymentService/validateCardBelongsToUser', () => {
    it('handle response when cardId belong to stripe customerId', async () => {
        await StripeLib.validateCardBelongsToUser.mockResolvedValue(true);
        const result = await paymentService.validateCardBelongsToUser(stripeCustomerId, customerCardId);
        expect(result).toBe(true);
    });

    it('handle response when unexpected error occurred', async () => {
        await StripeLib.validateCardBelongsToUser.mockRejectedValue(new Error('Unexpected Error Occurred'));
        const result = await paymentService.validateCardBelongsToUser(stripeCustomerId, customerCardId);
        expect(result.status).toBe(false);
    });
});

describe('unit testing for paymentService/createCustomer', () => {
    const userEmail = 'testCustomer@gmail.com';
    it('handle response when customer created successfully on stripe', async () => {
        await StripeLib.createCustomer.mockResolvedValue({ id: stripeCustomerId });
        const result = await paymentService.createCustomer(userEmail);
        expect(result).toHaveProperty('id')
    });

    it('handle response when unexpected error occurred', async () => {
        await StripeLib.createCustomer.mockRejectedValue(new Error('Unexpected Error Occurred'));
        const result = await paymentService.createCustomer(userEmail);
        expect(result.status).toBe(false);
    });
});

describe('unit testing for paymentService/isCardExist', () => {
    const cardLast4 = 1234;
    it('handle response when card exist', async () => {
        await StripeLib.isCardExist.mockResolvedValue({ id: stripeCustomerId });
        const result = await paymentService.isCardExist(stripeCustomerId, cardLast4);
        expect(result).toHaveProperty('id')
    });

    it('handle response when unexpected error occurred', async () => {
        await StripeLib.isCardExist.mockRejectedValue(new Error('Unexpected Error Occurred'));
        const result = await paymentService.isCardExist(stripeCustomerId, cardLast4);
        expect(result.status).toBe(false);
    });
});

describe('unit testing for paymentService/createCard', () => {
    it('handle response when card exist', async () => {
        await StripeLib.createCard.mockResolvedValue({ id: stripeCustomerId });
        const result = await paymentService.createCard(stripeCustomerId, cardToken);
        expect(result).toHaveProperty('id')
    });

    it('handle response when unexpected error occurred', async () => {
        await StripeLib.createCard.mockRejectedValue(new Error('Unexpected Error Occurred'));
        const result = await paymentService.createCard(stripeCustomerId, cardToken);
        expect(result.status).toBe(false);
    });
});

describe('unit testing for paymentService/retriveCards', () => {
    const cardData = [{
        "id": "testMasterCardCardId1",
        "brand": "MasterCard",
        "exp_month": 9,
        "last4": "4444",
        "isDefault": true
    },
    {
        "id": "testVisaCardId2",
        "brand": "Visa",
        "exp_month": 9,
        "last4": "4242",
        "isDefault": false
    }]
    it('handle response when card exist', async () => {
        await StripeLib.retriveCards.mockResolvedValue(cardData);
        const result = await paymentService.retriveCards(stripeCustomerId);
        expect(result[0]).toHaveProperty('id')
        expect(result[0]).toHaveProperty('brand')
        expect(result[0]).toHaveProperty('exp_month')
        expect(result[0]).toHaveProperty('last4')
    });

    it('handle response when unexpected error occurred', async () => {
        await StripeLib.retriveCards.mockRejectedValue(new Error('Unexpected Error Occurred'));
        const result = await paymentService.retriveCards(stripeCustomerId);
        expect(result.status).toBe(false);
    });
});

describe('unit testing for paymentService/deleteCard', () => {
    it('handle response when card exist', async () => {
        await StripeLib.deleteCard.mockResolvedValue({ id: stripeCustomerId });
        const result = await paymentService.deleteCard(stripeCustomerId, customerCardId);
        expect(result).toHaveProperty('id')
    });

    it('handle response when unexpected error occurred', async () => {
        await StripeLib.deleteCard.mockRejectedValue(new Error('Unexpected Error Occurred'));
        const result = await paymentService.deleteCard(stripeCustomerId, customerCardId);
        expect(result.status).toBe(false);
    });
});

describe('unit testing for paymentService/initializeTransactionOnChapa', () => {
    it('handle response when card exist', async () => {
        await ChapaLib.initializeTransaction.mockResolvedValue({ data: { checkout_url: `https://chapa.com/test/initialize-transaction?trxId=123` } });
        const result = await paymentService.initializeTransactionOnChapa(stripeCustomerId, customerCardId);
        expect(result).toHaveProperty('data')
        expect(result.data).toHaveProperty('checkout_url')
    });

    it('handle response when unexpected error occurred', async () => {
        await ChapaLib.initializeTransaction.mockRejectedValue(new Error('Unexpected Error Occurred'));
        const result = await paymentService.initializeTransactionOnChapa(stripeCustomerId, customerCardId);
        expect(result.status).toBe(false);
    });
});

describe('unit testing for paymentService/verifyPayment', () => {
    const transactionReferenceId = "testTransactionReferenceId123";

    it('handle response when payment verification failed', async () => {
        await ChapaLib.verifyPayment.mockResolvedValue({ status: false });
        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.CHAPA_PAYMENT_VARIFICATION_FAILED;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await paymentService.verifyPayment(transactionReferenceId);
        expect(result.code).toBe(responseCodeConstant.CHAPA_PAYMENT_VARIFICATION_FAILED);
    });

    it('handle response when payment verified successfully', async () => {
        await ChapaLib.verifyPayment.mockResolvedValue({
            status: true,
            data: {
                meta: {
                    user_id: 'lejRej',
                    payment_method: commonConstants.PAYMENT_METHOD.STRIPE,
                    event_id: 'kazYeJ',
                    booking_id: 'customEcryptBookingId123'
                }
            }
        });
        const result = await paymentService.verifyPayment(transactionReferenceId);
        expect(result.status).toBe(true);
        expect(result.data).toHaveProperty('meta');
        expect(result.data.meta).toHaveProperty('user_id');
        expect(result.data.meta).toHaveProperty('payment_method');
        expect(result.data.meta).toHaveProperty('event_id');
        expect(result.data.meta).toHaveProperty('booking_id');
    });

    it('handle response when unexpected error occurred', async () => {
        await ChapaLib.verifyPayment.mockRejectedValue(new Error('Unexpected Error Occurred'));
        const result = await paymentService.verifyPayment(transactionReferenceId);
        expect(result.status).toBe(false);
    });
});

describe('unit testing for paymentService/getPaymentBreakdown', () => {
    const gatewayType = commonConstants.PAYMENT_METHOD.STRIPE;

    it('handle response when entered bookingId is invalid', async () => {
        await commonHelpers.decrypt.mockResolvedValue(10);
        await commonHelpers.customDecrypt.mockResolvedValue({ status: false });
        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.INVALID_BOOKING_ID;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await paymentService.getPaymentBreakdown(paymentQuery, gatewayType);
        expect(result.code).toBe(responseCodeConstant.INVALID_BOOKING_ID);
    });

    it('handle response when event not found', async () => {
        await commonHelpers.decrypt.mockResolvedValue(10);
        await commonHelpers.customDecrypt.mockResolvedValue({ status: true, decrypted: 50 });
        await customerBookingModel.fetchEventDetails.mockResolvedValue(false);
        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.EVENT_NOT_FOUND;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await paymentService.getPaymentBreakdown(paymentQuery, gatewayType);
        expect(result.code).toBe(responseCodeConstant.EVENT_NOT_FOUND);
    });

    it('handle response when event is free', async () => {
        await commonHelpers.decrypt.mockResolvedValue(10);
        await commonHelpers.customDecrypt.mockResolvedValue({ status: true, decrypted: 50 });
        await customerBookingModel.fetchEventDetails.mockResolvedValue({ event_type: commonConstants.EVENT.TYPE.FREE, countryCode: 'US', stateCode: 'NY' });
        await customerBookingModel.getTotalBookingAmount.mockResolvedValue({ total_amount: 0 })
        const result = await paymentService.getPaymentBreakdown(paymentQuery, gatewayType);
        expect(result).toHaveProperty('subtotal');
        expect(result).toHaveProperty('processingFee');
        expect(result).toHaveProperty('total');
    });

    it('handle response when unexpected error occurred', async () => {
        await commonHelpers.decrypt.mockRejectedValue(new Error('Unexpected Error Occurred'));
        const result = await paymentService.getPaymentBreakdown(paymentQuery, gatewayType);
        expect(commonHelpers.decrypt).toHaveBeenCalledWith(paymentQuery.eventId);
    });

    it('handle success response', async () => {
        await commonHelpers.decrypt.mockResolvedValue(10);
        await commonHelpers.customDecrypt.mockResolvedValue({ status: true, decrypted: 1 });
        await customerBookingModel.fetchEventDetails.mockResolvedValue({
            id: 10,
            event_type: 1,
            organizer_id: 1,
            countryCode: 'US',
            stateCode: 'NY'
        });
        await customerBookingModel.getTotalBookingAmount.mockResolvedValue({ total_amount: 100, totalQuantity: 1 });
        await cardModel.isValidCardUser.mockResolvedValue({ stripe_customer_id: stripeCustomerId });
        await commonHelpers.customDecrypt.mockResolvedValue({ status: true, decrypted: 'cardId123' });

        await StripeLib.getCardDetails.mockResolvedValue({
            data: { country: 'US' }
        });

        await customerBookingModel.fetchPaymentFee.mockResolvedValue({
            adminFeeFlat: 1.0,
            adminFeePercent: 2.0,
            domesticFeePercent: 2.90,
            domesticFeeFlat: 0.30,
            internationalFeePercent: 1.50,
            internationalFeeFlat: 0.0
        });

        await serviceFeeProvider.calculateAppServiceFee.mockResolvedValue({
            subTotalWithAppServiceFee: 103,
            appServiceFeeFlatAmount: 1,
            appServiceFeePercentAmount: 2
        });

        await taxService.calculateTax.mockResolvedValue({
            total_tax: 4.12,
            breakdown: salesTax
        });

        paymentService.calculateTotalAmount = jest.fn().mockResolvedValue({
            ticketWithTax: 104.12,
            gatewayPercentAmount: 3.11,
            processingFee: 6.41,
            finalAmount: 110.53
        });

        const result = await paymentService.getPaymentBreakdown(paymentQuery, gatewayType);
        expect(result).toHaveProperty('subtotal');
        expect(result).toHaveProperty('processingFee');
        expect(result).toHaveProperty('taxes');
        expect(result.taxes[0]).toHaveProperty('taxType');
        expect(result.taxes[0]).toHaveProperty('taxPercent');
        expect(result.taxes[0]).toHaveProperty('taxAmount');
        expect(result.taxes[0]).toHaveProperty('taxTitle');
        expect(result).toHaveProperty('total');

        paymentBreakdownResponse = result;
    });
});

describe('unit testing for paymentService/calculateTotalAmount', () => {
    const calculationDetails = {
        ticketPrice: 100,
        ticketTax: 4.12,
        appServicePercentFee: 2,
        appServiceFixedFee: 1,
        gatewayPercentFee: 2.9,
        gatewayFixedFee: 0.30
    }

    it('should correctly calculate and return total amount', async () => {
        const result = await paymentService.calculateTotalAmount(calculationDetails);
        expect(result).toHaveProperty('ticketWithTax')
        expect(result).toHaveProperty('gatewayPercentAmount')
        expect(result).toHaveProperty('processingFee')
        expect(result).toHaveProperty('finalAmount')
    });

});

describe('unit testing for paymentService/initiatePayment', () => {
    const requestData = {
        event_id: 'kazYeJ',
        booking_id: 'customEcryptBookingId123',
        payment_method: commonConstants.PAYMENT_METHOD.STRIPE,
        payment_source_id: 'encryptedSourceId123'
    },
        userData = { user_id: 1 },
        getPendingTickets = { event_id: 'kazYeJ' };


    it('handle response if get bad response from getPaymentBreakdown function', async () => {
        let badRequestResponseObj = { ...badRequestResponse }
        badRequestResponseObj.code = responseCodeConstant.INVALID_CARD_ID;
        paymentService.getPaymentBreakdown = jest.fn().mockResolvedValue(badRequestResponseObj);

        const result = await paymentService.initiatePayment(requestData, userData, getPendingTickets);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.INVALID_CARD_ID);
    });

    it('handle response when payment amount is grater then stripe allowed max amount', async () => {
        paymentService.getPaymentBreakdown = jest.fn().mockResolvedValue(paymentBreakdownResponse);
        AzureKeyVault.getKeyVaultValue.mockResolvedValue(paymentBreakdownResponse.total - 1);

        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.STRIPE_MAX_PAYMENT_AMOUNT;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj)

        const result = await paymentService.initiatePayment(requestData, userData, getPendingTickets);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.STRIPE_MAX_PAYMENT_AMOUNT);
    });

    it('handle response when stripe customer id not exist', async () => {
        paymentService.getPaymentBreakdown = jest.fn().mockResolvedValue(paymentBreakdownResponse);
        AzureKeyVault.getKeyVaultValue.mockResolvedValue(paymentBreakdownResponse.total + 1);
        customerBookingModel.isValidCardUser.mockResolvedValue(false);

        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.CARD_NOT_FOUND;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj)

        const result = await paymentService.initiatePayment(requestData, userData, getPendingTickets);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.CARD_NOT_FOUND);
    });

    it('handle response when intent creation failed', async () => {
        paymentService.getPaymentBreakdown = jest.fn().mockResolvedValue(paymentBreakdownResponse);
        AzureKeyVault.getKeyVaultValue.mockResolvedValue(paymentBreakdownResponse.total + 1);
        customerBookingModel.isValidCardUser.mockResolvedValue({ stripe_customer_id: stripeCustomerId });
        commonHelpers.customDecrypt.mockResolvedValue({ decrypted: 'decryptSourceId123' });
        paymentService.createIntent = jest.fn().mockResolvedValue({ status: false });

        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.INTENT_CREATION_FAILED;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj)

        const result = await paymentService.initiatePayment(requestData, userData, getPendingTickets);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.INTENT_CREATION_FAILED);
    });

    it('handle response when intent created successfully for stripe', async () => {
        paymentService.getPaymentBreakdown = jest.fn().mockResolvedValue(paymentBreakdownResponse);
        AzureKeyVault.getKeyVaultValue.mockResolvedValue(paymentBreakdownResponse.total + 1);
        customerBookingModel.isValidCardUser.mockResolvedValue({ stripe_customer_id: stripeCustomerId });
        commonHelpers.customDecrypt.mockResolvedValue({ decrypted: 'decryptSourceId123' });
        let createIntentResObj = { ...createIntentRes };
        createIntentResObj.id = createIntentRes.intent_id;
        paymentService.createIntent = jest.fn().mockResolvedValue({
            status: true,
            data: createIntentResObj
        });

        const result = await paymentService.initiatePayment(requestData, userData, getPendingTickets);
        expect(result).toHaveProperty('intent_id');
        expect(result).toHaveProperty('client_secret');
        expect(result).toHaveProperty('status');
    });

    it('handle response when payment amount is grater then chapa allowed max amount', async () => {
        // change payment method stripe to chapa
        requestData.payment_method = commonConstants.PAYMENT_METHOD.CHAPA;

        paymentService.getPaymentBreakdown = jest.fn().mockResolvedValue(paymentBreakdownResponse);
        AzureKeyVault.getKeyVaultValue.mockResolvedValue(paymentBreakdownResponse.total - 1);
        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.CHAPA_MAX_PAYMENT_AMOUNT;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj)

        const result = await paymentService.initiatePayment(requestData, userData, getPendingTickets);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.CHAPA_MAX_PAYMENT_AMOUNT);
    });

    it('handle response when chapa transaction initializetion failed', async () => {
        paymentService.getPaymentBreakdown = jest.fn().mockResolvedValue(paymentBreakdownResponse);
        AzureKeyVault.getKeyVaultValue.mockResolvedValue(paymentBreakdownResponse.total + 1);
        customerBookingModel.fetchCustomerProfileDetails.mockResolvedValue({
            first_name: 'john',
            last_name: 'doe',
            email: 'johndoe@gmail.com'
        });
        paymentService.initializeTransactionOnChapa = jest.fn().mockResolvedValue({ status: false });

        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.TRANSACTION_INITIALIZETION_FAILED;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj)

        const result = await paymentService.initiatePayment(requestData, userData, getPendingTickets);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.TRANSACTION_INITIALIZETION_FAILED);
    });

    it('handle response when chapa transaction initializetion successfully and got checkoutUrl', async () => {
        paymentService.getPaymentBreakdown = jest.fn().mockResolvedValue(paymentBreakdownResponse);
        AzureKeyVault.getKeyVaultValue.mockResolvedValue(paymentBreakdownResponse.total + 1);
        customerBookingModel.fetchCustomerProfileDetails.mockResolvedValue({
            first_name: 'john',
            last_name: 'doe',
            email: 'johndoe@gmail.com'
        });
        paymentService.initializeTransactionOnChapa = jest.fn().mockResolvedValue({
            status: true,
            data: {
                data: { checkout_url: 'https://chapa.com/test/initialize-transaction?trxId=123' }
            }
        });

        const result = await paymentService.initiatePayment(requestData, userData, getPendingTickets);
        expect(result).toHaveProperty('checkoutUrl');
    });


});

describe('unit testing for paymentService/retrivePaymentIntentAndPaymentBreakdown', () => {

    const requestData = {
        payment_method: commonConstants.PAYMENT_METHOD.STRIPE,
        payment_token: 'card_1Oc2b9Gn0yyhnUzN0prQGZ0h',
        event_id: 1,
        booking_id: 1
    },
        userData = { user_id: 1, language: 'en' };

    it('handle response when intent id already used', async () => {
        customerBookingModel.isPaymentIntentIdExist.mockResolvedValue(true);
        const badRequestResponseObj = { ...badRequestResponse }
        badRequestResponseObj.code = responseCodeConstant.INTENT_ID_ALREADY_USED;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await paymentService.retrivePaymentIntentAndPaymentBreakdown(requestData, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.INTENT_ID_ALREADY_USED);
    });

    it('handle response  when provided intent id is invalid', async () => {
        customerBookingModel.isPaymentIntentIdExist.mockResolvedValue(false);
        StripeLib.retrivePaymentIntents.mockResolvedValue({ status: false });

        const badRequestResponseObj = { ...badRequestResponse }
        badRequestResponseObj.code = responseCodeConstant.INVALID_INTENT_ID;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await paymentService.retrivePaymentIntentAndPaymentBreakdown(requestData, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.INVALID_INTENT_ID);
    });

    it('handle response when total amount not match', async () => {
        customerBookingModel.isPaymentIntentIdExist.mockResolvedValue(false);
        StripeLib.retrivePaymentIntents.mockResolvedValue({
            status: true,
            data: { amount: 100, payment_method: 1 }
        });
        commonHelpers.customEncrypt.mockResolvedValue('encryptedCardId');

        paymentService.getPaymentBreakdown = jest.fn().mockResolvedValue(paymentBreakdownResponse);

        const badRequestResponseObj = { ...badRequestResponse }
        badRequestResponseObj.code = responseCodeConstant.INVALID_TOTAL_AMOUNT;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await paymentService.retrivePaymentIntentAndPaymentBreakdown(requestData, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.INVALID_TOTAL_AMOUNT);
    });

    it('handle response when payment not confirm', async () => {
        customerBookingModel.isPaymentIntentIdExist.mockResolvedValue(false);
        StripeLib.retrivePaymentIntents.mockResolvedValue({
            status: true,
            data: { status: false, amount: (110.53 * 100), payment_method: 1 }
        });
        commonHelpers.customEncrypt.mockResolvedValue('encryptedCardId');

        paymentService.getPaymentBreakdown = jest.fn().mockResolvedValue(paymentBreakdownResponse);

        const badRequestResponseObj = { ...badRequestResponse }
        badRequestResponseObj.code = responseCodeConstant.PAYMENT_NOT_CONFIRMED;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await paymentService.retrivePaymentIntentAndPaymentBreakdown(requestData, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.PAYMENT_NOT_CONFIRMED);
    });

    it('handle response when intentId verify successfully and fetch payment breakdown', async () => {
        customerBookingModel.isPaymentIntentIdExist.mockResolvedValue(false);
        StripeLib.retrivePaymentIntents.mockResolvedValue({
            status: true,
            data: { status: true, amount: (110.53 * 100), payment_method: 1 }
        });
        commonHelpers.customEncrypt.mockResolvedValue('encryptedCardId');
        paymentService.getPaymentBreakdown = jest.fn().mockResolvedValue(paymentBreakdownResponse);
        commonHelpers.prepareResponse.mockResolvedValue(paymentBreakdownResponse);

        const result = await paymentService.retrivePaymentIntentAndPaymentBreakdown(requestData, userData);
        expect(result).toHaveProperty('subtotal');
        expect(result).toHaveProperty('processingFee');
        expect(result).toHaveProperty('total');
    });

    it('handle response when get bad response from getPaymentBreakdown function', async () => {
        const requestData = {
            payment_method: commonConstants.EVENT.TYPE.FREE,
            event_id: 1,
            booking_id: 2
        }
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.INVALID_BOOKING_ID;
        paymentService.getPaymentBreakdown = jest.fn().mockResolvedValue(badRequestResponseObj);

        const result = await paymentService.retrivePaymentIntentAndPaymentBreakdown(requestData, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.INVALID_BOOKING_ID);
    });

});


describe('unit testing for paymentService/registerCardWithCustomer', () => {
    const userId = 1, cardToken = '', cardVerify = { data: { card: { last4: 1234 } } };

    it('when user account not found', async () => {
        cardModel.isValidCardUser.mockResolvedValue(false);
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.ACCONUT_NOT_FOUND;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await paymentService.registerCardWithCustomer(userId, cardToken, cardVerify);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.ACCONUT_NOT_FOUND);
    });

    it('when card already exist', async () => {
        cardModel.isValidCardUser.mockResolvedValue({ stripe_customer_id: null });
        StripeLib.createCustomer.mockResolvedValue({ id: stripeCustomerId });
        cardModel.updateStripeId.mockResolvedValue(true);

        paymentService.isCardExist = jest.fn().mockResolvedValue(false);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.CARD_ALREADY_EXIST;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await paymentService.registerCardWithCustomer(userId, cardToken, cardVerify);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.CARD_ALREADY_EXIST);
    });

    it('when card already exist', async () => {
        cardModel.isValidCardUser.mockResolvedValue({ stripe_customer_id: null });
        StripeLib.createCustomer.mockResolvedValue({ id: stripeCustomerId });
        cardModel.updateStripeId.mockResolvedValue(true);

        paymentService.isCardExist = jest.fn().mockResolvedValue(true);
        paymentService.createCard = jest.fn().mockResolvedValue({ status: false, data: { raw: { message: 'process failed' } } });
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponse);

        const result = await paymentService.registerCardWithCustomer(userId, cardToken, cardVerify);
        expect(result.status_code).toBe(400);
    });

    it('when card already exist', async () => {
        cardModel.isValidCardUser.mockResolvedValue({ stripe_customer_id: null });
        StripeLib.createCustomer.mockResolvedValue({ id: stripeCustomerId });
        cardModel.updateStripeId.mockResolvedValue(true);

        paymentService.isCardExist = jest.fn().mockResolvedValue(true);
        paymentService.createCard = jest.fn().mockResolvedValue({ status: true });
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        const result = await paymentService.registerCardWithCustomer(userId, cardToken, cardVerify);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

});


describe('unit testing for paymentService/verifyCustomerAndCardId', () => {
    const userData = {user_id: 1}, reqParams = {card_id: customerCardId};
    it('handle response when provied cardId is invalid', async () => {
        cardModel.isValidCardUser.mockResolvedValue({stripe_customer_id:stripeCustomerId});
        commonHelpers.customDecrypt.mockResolvedValue({status:false})
        let badRequestResponseObj = {...badRequestResponse}
        badRequestResponseObj.code = responseCodeConstant.INVALID_CARD_ID
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await paymentService.verifyCustomerAndCardId(userData, reqParams);
        expect(result.status_code).toBe(400)
        expect(result.code).toBe(responseCodeConstant.INVALID_CARD_ID);
    });


    it('handle response when card not belong with the user', async () => {
        cardModel.isValidCardUser.mockResolvedValue({stripe_customer_id:stripeCustomerId});
        commonHelpers.customDecrypt.mockResolvedValue({status:true, decrypted: "decrypteCardId123"});
        paymentService.validateCardBelongsToUser = jest.fn().mockResolvedValue(false);

        let badRequestResponseObj = {...badRequestResponse}
        badRequestResponseObj.code = responseCodeConstant.INVALID_CARD_ID
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await paymentService.verifyCustomerAndCardId(userData, reqParams);
        expect(result.status_code).toBe(400)
        expect(result.code).toBe(responseCodeConstant.INVALID_CARD_ID);
    });
});


describe('unit testing for paymentService/fetchCardList', () => {
    const userId = 1;
    it('handle success response', async () => {
        cardModel.isValidCardUser.mockResolvedValue({stripe_customer_id: stripeCustomerId});
        paymentService.retriveCards = jest.fn().mockResolvedValue({status:true, data: []});
        const result = await paymentService.fetchCardList(userId);
        expect(result).toStrictEqual([]);
    });
});