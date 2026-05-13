import path from "path";
import { LocalStorage } from "node-localstorage";
import responseCodeConstant from '~/constants/responseCodeConstant';

// import the dependency
const container = require('~/dependency'),
    cardService = container.resolve("cardService"),
    paymentService = container.resolve("paymentService"),
    commonHelpers = container.resolve("commonHelpers");

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// Mock dependencies
jest.mock('../../../../../services/paymentService');
jest.mock('../../../../../helpers/commonHelpers');

describe('unit testing for cardService/verifyCardToken', () => {
    const token = 'test_tok_visa';

    it('should return bad request when card verification fails', async () => {
        await paymentService.verifyCardToken.mockResolvedValue({ status: false });
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.CARD_VERIFICATION_FAILED;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await cardService.verifyCardToken(token);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.CARD_VERIFICATION_FAILED);
    });

    it('should return success response when card is verified', async () => {
        const mockResponse = { status: true, cardData: { last4: '4242' } };
        await paymentService.verifyCardToken.mockResolvedValue(mockResponse);

        const result = await cardService.verifyCardToken(token);
        expect(result).toEqual(mockResponse);
        expect(paymentService.verifyCardToken).toHaveBeenCalledWith(token);
    });
});

describe('unit testing for cardService/addCustomerCards', () => {
    const req = {
        body: { card_token: 'test_tok_visa' },
        user: { user_id: 1 }
    };

    it('should return bad request when card verification fails', async () => {
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.CARD_VERIFICATION_FAILED;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        cardService.verifyCardToken = jest.fn().mockResolvedValue(badRequestResponseObj);

        const result = await cardService.addCustomerCards(req);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.CARD_VERIFICATION_FAILED);
        expect(paymentService.registerCardWithCustomer).not.toHaveBeenCalled();
    });

    it('should return success response when card is verified and registered successfully', async () => {
        const cardVerifyResponse = { status: true, cardData: { last4: '4242' } };
        const registerResponse = { success: true, message: 'Card registered successfully' };
        cardService.verifyCardToken = jest.fn().mockResolvedValue(cardVerifyResponse);
        paymentService.registerCardWithCustomer.mockResolvedValue(registerResponse);

        const result = await cardService.addCustomerCards(req);
        expect(result).toEqual(registerResponse);
        expect(cardService.verifyCardToken).toHaveBeenCalledWith(req.body.card_token);
    });

    it('should return internal server error when an unexpected error occurs', async () => {
        cardService.verifyCardToken = jest.fn().mockRejectedValue(new Error('internal server error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await cardService.addCustomerCards(req);
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });


});

describe('unit testing for cardService/customerCardsList', () => {
    const req = {
        user: { user_id: 1 }
    };

    it('should return filtered and encrypted card list when fetched successfully', async () => {
        const mockCardList = [
            { id: 'card_1', object: 'card', brand: 'Visa', last4: '4242', exp_month: 12, exp_year: 2025, isDefault: true }
        ];
        const encryptedCardList = [
            { id: 'encrypted_card_1', object: 'card', brand: 'Visa', last4: '4242', exp_month: 12, exp_year: 2025, isDefault: true }
        ];

        paymentService.fetchCardList.mockResolvedValue(mockCardList);
        cardService.getSelectedProperties = jest.fn();
        commonHelpers.customEncrypt = jest.fn().mockResolvedValueOnce('encrypted_card_1');
        const successResponseObj = { ...successResponse };
        successResponseObj.response = encryptedCardList;

        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);
        const result = await cardService.customerCardsList(req);
        expect(result).toEqual(successResponseObj);
        expect(paymentService.fetchCardList).toHaveBeenCalledWith(req.user.user_id);
    });

    it('should return internal server error when an unexpected error occurs', async () => {
        paymentService.fetchCardList.mockRejectedValue(new Error('unexpected error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await cardService.customerCardsList(req);
        expect(result).toEqual(internalServerError);
    });
});

describe('unit testing for cardService/deleteCustomerCards', () => {
    const req = {
        user: { user_id: 1 },
        params: { card_id: 'card_123' }
    };

    it('should return bad request when customer verification fails', async () => {
        paymentService.verifyCustomerAndCardId.mockResolvedValue(badRequestResponse);
        const result = await cardService.deleteCustomerCards(req);
        expect(paymentService.verifyCustomerAndCardId).toHaveBeenCalledWith(req.user, req.params);
        expect(paymentService.deleteCard).not.toHaveBeenCalled();
        expect(result).toEqual(badRequestResponse);
    });


    it('should return bad request when deleteCard fails', async () => {
        const mockVerificationResult = {
            status_code: 200,
            customerGatwayId: 'gateway_123',
            decryptedCardId: { decrypted: 'card_123' }
        };
        paymentService.verifyCustomerAndCardId.mockResolvedValue(mockVerificationResult);
        paymentService.deleteCard.mockResolvedValue({ status: false });
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.USER_CARD_NOT_DELETED;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await cardService.deleteCustomerCards(req);
        expect(paymentService.verifyCustomerAndCardId).toHaveBeenCalledWith(req.user, req.params);
        expect(result).toEqual(badRequestResponseObj);
    });

    it('should delete card successfully and return success response', async () => {
        const mockVerificationResult = {
            customerGatwayId: 'gateway_123',
            decryptedCardId: { decrypted: 'card_123' }
        };
        paymentService.verifyCustomerAndCardId.mockResolvedValue(mockVerificationResult);
        paymentService.deleteCard.mockResolvedValue({ status: true });
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        const result = await cardService.deleteCustomerCards(req);
        expect(paymentService.verifyCustomerAndCardId).toHaveBeenCalledWith(req.user, req.params);
        expect(paymentService.deleteCard).toHaveBeenCalledWith(mockVerificationResult.customerGatwayId, mockVerificationResult.decryptedCardId.decrypted);
        expect(result).toEqual(successResponse);
    });


    it('should return internal server error when an unexpected error occurs', async () => {
        paymentService.verifyCustomerAndCardId.mockRejectedValue(new Error('unexpected error occurs'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await cardService.deleteCustomerCards(req);
        expect(paymentService.verifyCustomerAndCardId).toHaveBeenCalledWith(req.user, req.params);
        expect(result.status_code).toBe(500);
    });
});

describe('unit testing for cardService/updateCustomerCards', () => {
    const req = {
        user: { user_id: 1 },
        params: { card_id: 'card_123' },
        body: { card_token: 'test_token' }
    };

    it('should return bad request when customer verification fails', async () => {
        paymentService.verifyCustomerAndCardId.mockResolvedValue(badRequestResponse);

        const result = await cardService.updateCustomerCards(req);
        expect(paymentService.verifyCustomerAndCardId).toHaveBeenCalledWith(req.user, req.params);
        expect(result.status_code).toBe(400);
    });

    it('should return bad request when card token is invalid', async () => {
        const mockVerificationResult = {
            customerGatwayId: 'gateway_123',
            decryptedCardId: { decrypted: 'card_123' }
        };
        paymentService.verifyCustomerAndCardId.mockResolvedValue(mockVerificationResult);
        cardService.verifyCardToken = jest.fn().mockResolvedValue(badRequestResponse);

        const result = await cardService.updateCustomerCards(req);
        expect(cardService.verifyCardToken).toHaveBeenCalledWith(req.body.card_token);
        expect(result.status_code).toBe(400);
    });


    it('should return bad request if the card exists', async () => {
        const mockVerificationResult = {
            customerGatwayId: 'gateway_123',
            decryptedCardId: { decrypted: 'card_123' }
        };
        paymentService.verifyCustomerAndCardId.mockResolvedValue(mockVerificationResult);
        const mockverifyCardTokenResult = { status: true, data: { card: { last4: '4242' } } }
        cardService.verifyCardToken = jest.fn().mockResolvedValue(mockverifyCardTokenResult);
        paymentService.isCardExist.mockResolvedValue(false);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.CARD_ALREADY_EXIST;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await cardService.updateCustomerCards(req);
        expect(paymentService.isCardExist).toHaveBeenCalledWith(mockVerificationResult.customerGatwayId, mockverifyCardTokenResult.data.card.last4);
        expect(result.code).toBe(responseCodeConstant.CARD_ALREADY_EXIST);
    });


    it('should return bad request when deleteCard fails', async () => {
        const mockVerificationResult = {
            customerGatwayId: 'gateway_123',
            decryptedCardId: { decrypted: 'card_123' }
        };
        paymentService.verifyCustomerAndCardId.mockResolvedValue(mockVerificationResult);
        const mockverifyCardTokenResult = { status: true, data: { card: { last4: '4242' } } }
        cardService.verifyCardToken = jest.fn().mockResolvedValue(mockverifyCardTokenResult);
        paymentService.isCardExist.mockResolvedValue(true);
        paymentService.deleteCard.mockResolvedValue({ status: false });

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.USER_CARD_NOT_DELETED;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await cardService.updateCustomerCards(req);
        expect(paymentService.deleteCard).toHaveBeenCalledWith(mockVerificationResult.customerGatwayId, mockVerificationResult.decryptedCardId.decrypted);
        expect(result.code).toBe(responseCodeConstant.USER_CARD_NOT_DELETED);
    });


    it('should return bad request when card creation fails', async () => {
        const mockVerificationResult = {
            customerGatwayId: 'gateway_123',
            decryptedCardId: { decrypted: 'card_123' }
        };
        paymentService.verifyCustomerAndCardId.mockResolvedValue(mockVerificationResult);
        const mockverifyCardTokenResult = { status: true, data: { card: { last4: '4242' } } }
        cardService.verifyCardToken = jest.fn().mockResolvedValue(mockverifyCardTokenResult);
        paymentService.isCardExist.mockResolvedValue(true);
        paymentService.deleteCard.mockResolvedValue({ status: true });
        paymentService.createCard.mockResolvedValue({ status: false, data: { raw: { message: 'CARD_CREATION_FAILED' } } });

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.CARD_CREATION_FAILED;
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await cardService.updateCustomerCards(req);
        expect(paymentService.createCard).toHaveBeenCalledWith(mockVerificationResult.customerGatwayId, req.body.card_token);
        expect(result.code).toBe('CARD_CREATION_FAILED');
    });

    it('should return success when card is updated successfully', async () => {
        const mockVerificationResult = {
            customerGatwayId: 'gateway_123',
            decryptedCardId: { decrypted: 'card_123' }
        };
        paymentService.verifyCustomerAndCardId.mockResolvedValue(mockVerificationResult);
        const mockverifyCardTokenResult = { status: true, data: { card: { last4: '4242' } } }
        cardService.verifyCardToken = jest.fn().mockResolvedValue(mockverifyCardTokenResult);
        paymentService.isCardExist.mockResolvedValue(true);
        paymentService.deleteCard.mockResolvedValue({ status: true });
        paymentService.createCard.mockResolvedValue({ status: true });
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        const result = await cardService.updateCustomerCards(req);
        expect(paymentService.createCard).toHaveBeenCalledWith(mockVerificationResult.customerGatwayId, req.body.card_token);
        expect(result.status_code).toBe(responseCodeConstant.SUCCESS);
        expect(result.code).toBe(responseCodeConstant.SUCCESS);
    });

    it('should return internal server error when an unexpected error occurs', async () => {
        paymentService.verifyCustomerAndCardId.mockRejectedValue(new Error('unexpected error occurs'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await cardService.updateCustomerCards(req);
        expect(paymentService.verifyCustomerAndCardId).toHaveBeenCalledWith(req.user, req.params);
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(responseCodeConstant.INTERNAL_ERROR);
    });
});