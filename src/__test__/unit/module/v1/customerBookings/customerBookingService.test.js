import path from "path";
import { LocalStorage } from "node-localstorage";
import commonConstants from '~/constants/commonConstants';
import responseCodeConstant from '~/constants/responseCodeConstant';


// import the dependency
const container = require('~/dependency'),
    customerBookingService = container.resolve("customerBookingService"),
    paymentService = container.resolve("paymentService"),
    customerBookingModel = container.resolve("CustomerBookingModel"),
    commonHelpers = container.resolve("commonHelpers"),
    DateTimeUtil = container.resolve("DateTimeUtil");

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// Mock dependencies
jest.mock('../../../../../modules/v1/customer_booking/models/CustomerBookingModel');
jest.mock('../../../../../services/paymentService');
jest.mock('../../../../../helpers/commonHelpers');
jest.mock('../../../../../utils/DateTimeUtil');

const ticketsObj = [{ 'ticket_id': 'lejRej', 'quantity': 1 }],
    userData = { 'user_id': 1, organization_id: 1 },
    paymentBreakdownObj = {
        "subtotal": 100,
        "processingFee": 3.23,
        "total": 103.23
    }

// add tickets API
describe('unit testing for customerBookingService/addTickets', () => {

    let requestBody = {
        'event_id': 'lejRej',
        'tickets': JSON.stringify(ticketsObj),
        'payment_method': commonConstants.PAYMENT_METHOD.CHAPA
    };

    it('handle success response', async () => {
        // mock the encrypted event ID
        commonHelpers.decrypt.mockResolvedValue(1);

        customerBookingService.validateTicketJsonObject = jest.fn().mockResolvedValue({
            userTicketsData: {
                'eventId': 1,
                'eventTicketTypeId': 2,
                'totalQuantity': 1
            }
        });

        // mock fetchPendingBookingId function, booking id will be undified for first tym of every new booking
        customerBookingModel.fetchPendingBookingId.mockResolvedValue(false);

        // mock createUserBooking function, ticket added successfully and return booking id
        customerBookingModel.createUserBooking.mockResolvedValue({status: true, bookingId:1});

        // mock customEncrypt helper function, to encrypt booking id
        const returnedBookingId = await commonHelpers.customEncrypt.mockResolvedValue('6cad4bb12820c86b072c889e7cba17162396ec636c2028aac1557c9c21d5f168');

        // mock getPaymentBreakdown function to get payment breakdown
        const paymentBreakdown = await paymentService.getPaymentBreakdown.mockResolvedValue(paymentBreakdownObj);

        // prepare response data
        const successResponseObj = { ...successResponse };
        successResponseObj.response = {
            'bookingId': await returnedBookingId(),
            'paymentBreakdown': await paymentBreakdown()
        }

        // mock prepared response
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await customerBookingService.addTickets(requestBody, userData);
        // verify result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
        expect(result.response).toHaveProperty('bookingId');
        expect(result.response).toHaveProperty('paymentBreakdown');
    });

    it('handle bad request response', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        customerBookingService.validateTicketJsonObject = jest.fn().mockResolvedValue({
            userTicketsData: {
                'eventId': 1,
                'eventTicketTypeId': 2,
                'totalQuantity': 1
            }
        });
        // mock fetchPendingBookingId function, booking id will be undified for first tym of every new booking
        await customerBookingModel.fetchPendingBookingId.mockResolvedValue({booking_id:1});
        await commonHelpers.customEncrypt.mockResolvedValue('6cad4bb12820c86b072c889e7cba17162396ec636c2028aac1557c9c21d5f168InvalidBookingId');
        await commonHelpers.customDecrypt.mockResolvedValue({ status: false });

        // prepare reponse for invalid booking id
        let responseObj = { ...badRequestResponse };
        responseObj.code = 224;
        await commonHelpers.prepareResponse.mockResolvedValue(responseObj);

        const result = await customerBookingService.addTickets(requestBody, userData);
        // verify result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(224);
    })

    it('handle error received in catch block', async () => {
        // mock the encrypted event ID
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock fetchPendingBookingId function, booking id will be undified for first tym of every new booking
        customerBookingModel.fetchPendingBookingId.mockResolvedValue(false);

        // mock createUserBooking function to get internal server error
        customerBookingModel.createUserBooking.mockRejectedValue(new Error('Internal Server Error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await customerBookingService.addTickets(requestBody, userData);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });

});

// delete tickets API
describe('unit testing for customerBookingService/deletePendingTicket', () => {
    const bookingId = "0afe87c34282e9e25b55284220b5baa460a45cf8542fc15d8de6a46babca27e3";

    it('handle success response', async () => {
        // mock the customDecrypt event ID
        commonHelpers.customDecrypt.mockResolvedValue({ status: true, decrypted: 1 });

        // mock the deletePendingTicketBookings function to delete pending tickets successfully
        customerBookingModel.deleteOrFetchPendingTicketBookings.mockResolvedValue(true);

        // mock prepareResponse function to get success response
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        const result = await customerBookingService.deletePendingTicket(bookingId);
        // verify result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
    });

    it('handle bad requset response', async () => {
        // mock the customDecrypt function for invalid booking id
        commonHelpers.customDecrypt.mockResolvedValue({ status: false });

        // prepare reponse for invalid booking id
        let responseObj = { ...badRequestResponse };
        responseObj.code = 224;

        // mock prepareResponse function to get bad request response
        commonHelpers.prepareResponse.mockResolvedValue(responseObj);

        const result = await customerBookingService.deletePendingTicket(bookingId);
        // verify result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(224);
    });

    it('handle internal server error response', async () => {
        // mock the customDecrypt event ID
        commonHelpers.customDecrypt.mockResolvedValue({ status: true, decrypted: 1 });

        // mock the deleteOrFetchPendingTicketBookings function for the exeption
        customerBookingModel.deleteOrFetchPendingTicketBookings.mockRejectedValue(new Error('Internal Server Error'));

        // mock prepareResponse function for server error
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await customerBookingService.deletePendingTicket(bookingId);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});


// Create Payment Intent API
describe('unit testing for customerBookingService/initiatePayment', () => {

    const requestData = {
        booking_id: '0afe87c34282e9e25b55284220b5baa460a45cf8542fc15d8de6a46babca27e3',
        event_id: 'lejRej',
        payment_method: commonConstants.PAYMENT_METHOD.STRIPE,
        payment_source_id: 'VWIudEVJbeQumeYrx5I5HTbiJnxLWdYNzWVFVWIudEVJbeQumeYrx5I5HTbiJnxLWdYNzWVF'
    }

    it('handle success response', async () => {
        // mock the customDecrypt event ID
        commonHelpers.customDecrypt.mockResolvedValue({ status: true, decrypted: 1 });

        // mock fetchCustomerPendingTickets to fetch 
        customerBookingModel.fetchCustomerPendingTickets.mockResolvedValue([{ event_id: 1, event_ticket_type_id: 1, total_quantity: 3 }]);

        // mock getDifferenceInMinutes function to fetch ticket hold time
        DateTimeUtil.getDifferenceInMinutes.mockResolvedValue(2);

        // mock encrypt event id
        commonHelpers.encrypt.mockResolvedValue(1);

        // mock initiatePayment function to get intent id for stripe
        const responseData = await paymentService.initiatePayment.mockResolvedValue({
            "intent_id": "pi_3Oc2boGn0yyhnUzN17p44KMb",
            "client_secret": "pi_3Oc2boGn0yyhnUzN17p44KMb_secret_tUuOsOmqboQyhhwzoK1h0RvVe",
            "status": "success"
        });

        // prepare sucess response
        let successResponseObj = { ...successResponse };
        successResponseObj.response = await responseData();

        // mock prepare response
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await customerBookingService.initiatePayment(requestData, userData);
        // verify result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result.response).toHaveProperty('intent_id');
        expect(result.response).toHaveProperty('client_secret');
    });

    it('handle bad request response when pending ticket not found', async () => {
        // mock the customDecrypt event ID
        commonHelpers.customDecrypt.mockResolvedValue({ status: true, decrypted: 1 });

        // mock fetchCustomerPendingTickets to fetch 
        customerBookingModel.fetchCustomerPendingTickets.mockResolvedValue(undefined);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.PENDING_TICKETS_NOT_FOUND;

        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await customerBookingService.initiatePayment(requestData, userData);
        // verify result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(186);
    });

    it('handle bad request response when ticket holding time out', async () => {
        // mock the customDecrypt event ID
        commonHelpers.customDecrypt.mockResolvedValue({ status: true, decrypted: 1 });

        // mock fetchCustomerPendingTickets to fetch 
        customerBookingModel.fetchCustomerPendingTickets.mockResolvedValue([{ event_id: 1, event_ticket_type_id: 1, total_quantity: 3 }]);

        // mock getDifferenceInMinutes function to fetch ticket hold time
        DateTimeUtil.getDifferenceInMinutes.mockResolvedValue(50);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.TICKET_HOLDING_TIME_OUT;

        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        const result = await customerBookingService.initiatePayment(requestData, userData);
        // verify result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(225);
    });

    it('handle internal server error response', async () => {
        // mock the customDecrypt event ID
        commonHelpers.customDecrypt.mockResolvedValue({ status: true, decrypted: 1 });

        // mock fetchCustomerPendingTickets to fetch 
        customerBookingModel.fetchCustomerPendingTickets.mockRejectedValue(new Error('Internal Server Error'));

        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await customerBookingService.initiatePayment(requestData, userData);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});


// Get Payment Breakdown API
describe('unit testing for customerBookingService/getPaymentBreakdownService', () => {

    const requestQuery = {
        event_id: "lejRej",
        booking_id: "lejRej",
        card_id: null,
        payment_method: commonConstants.PAYMENT_METHOD.STRIPE
    }

    it('handle success response', async () => {
        // mock getPaymentBreakdown function to get payment breakdown
        const returnData = await paymentService.getPaymentBreakdown.mockResolvedValue(paymentBreakdownObj);

        // prepare success response
        const successResponseObj = { ...successResponse };
        successResponseObj.response = await returnData();

        // mock prepareResponse for success response
        commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await customerBookingService.getPaymentBreakdownService(requestQuery, userData);
        // verify result
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result.response).toHaveProperty('subtotal');
        expect(result.response).toHaveProperty('processingFee');
        expect(result.response).toHaveProperty('total');
    });

    it('handle bad request response', async () => {

        // prepare bad request response
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.INVALID_BOOKING_ID;
        const response = await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        // mock getPaymentBreakdown function to get bad request response
        paymentService.getPaymentBreakdown.mockResolvedValue(await response());

        const result = await customerBookingService.getPaymentBreakdownService(requestQuery, userData);
        // verify result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(224);
    });

    it('handle internal server error response', async () => {
        // mock getPaymentBreakdown for exeption
        paymentService.getPaymentBreakdown.mockRejectedValue(new Error('Internal Server Error'));

        // prepare response for internal server error
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await customerBookingService.getPaymentBreakdownService(requestQuery, userData);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});


// verify chapa transaction API
describe('unit testing for customerBookingService/verifyTransaction', () => {
    const requestParams = { trx_ref: "PHTX-f12sdatl4s6s4rfd23asdfp5dfs" },
        verifyResult = {
            data: {
                amount: 103.23,
                meta: {
                    'user_id': "lejRej",
                    'payment_method': 2,
                    'event_id': "lejRej",
                    'booking_id': "0afe87c34282e9e25b55284220b5baa460a45cf8542fc15d8de6a46babca27e3",
                }
            }
        }

    it('handle bad request response when payment not verify on chapa', async () => {

        // prepare response for bad request
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.CHAPA_PAYMENT_VARIFICATION_FAILED;

        // mock verifyPayment function to get bad request response
        paymentService.verifyPayment.mockResolvedValue(badRequestResponseObj);

        const result = await customerBookingService.verifyTransaction(requestParams);
        // verify result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(206);
    });


    it('handle bad request response when payment breakdown function throw exeption ', async () => {

        // mock verifyPayment function to verify payment successfully
        paymentService.verifyPayment.mockResolvedValue(verifyResult);

        // prepare response for bad request
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.EVENT_NOT_FOUND;

        // mock getPaymentBreakdown function to get bad request response
        paymentService.getPaymentBreakdown.mockResolvedValue(badRequestResponseObj);

        const result = await customerBookingService.verifyTransaction(requestParams);
        // verify result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(145);
    });


    it('handle bad request response when paid amount not match', async () => {
        const verifyResultObj = { ...verifyResult };
        verifyResultObj.data.amount = 152.98;
        // mock verifyPayment function to verify payment successfully
        paymentService.verifyPayment.mockResolvedValue(verifyResultObj);

        // mock getPaymentBreakdown function to get bad request response
        paymentService.getPaymentBreakdown.mockResolvedValue(paymentBreakdownObj);

        // prepare response for bad request
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.INVALID_TOTAL_AMOUNT;

        // mock response for bad request
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await customerBookingService.verifyTransaction(requestParams);
        // verify result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(190);

    });


    it('handle bad request response when provide invalid booking id', async () => {

        // mock verifyPayment function to verify payment successfully
        paymentService.verifyPayment.mockResolvedValue(verifyResult);

        // mock getPaymentBreakdown function to get bad request response
        paymentService.getPaymentBreakdown.mockResolvedValue(paymentBreakdownObj);

        // mock the customDecrypt function for invalid booking id
        commonHelpers.customDecrypt.mockResolvedValue({ status: false });

        // prepare response for bad request
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.INVALID_BOOKING_ID;

        // mock response for bad request
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await customerBookingService.verifyTransaction(requestParams);
        // verify result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(224);
    });

    /* This unit test cases not reflect on coverage report
        it('handle bad request response when ticket booking failed', async () => {
            // mock verifyPayment function to verify payment successfully
            paymentService.verifyPayment.mockResolvedValue(verifyResult);

            // mock getPaymentBreakdown function to get bad request response
            paymentService.getPaymentBreakdown.mockResolvedValue(paymentBreakdownObj);

            // mock the customDecrypt function for invalid booking id
            commonHelpers.customDecrypt.mockResolvedValue({ status: true, decrypted: 1 });

            customerBookingService.confirmBooking(false);

            // prepare response for bad request
            const badRequestResponseObj = {...badRequestResponse};
            badRequestResponseObj.code = responseCodeConstant.TICKET_BOOKING_FAILED;

            // mock response for bad request
            commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

            const result = await customerBookingService.verifyTransaction(requestParams);
            // verify result
            expect(result.status_code).toBe(400);
            expect(result.code).toBe(179);
        });


        it('handle success response when payment verify successfully', async () => {
            // mock verifyPayment function to verify payment successfully
            paymentService.verifyPayment.mockResolvedValue(verifyResult);

            // mock getPaymentBreakdown function to get bad request response
            paymentService.getPaymentBreakdown.mockResolvedValue(paymentBreakdownObj);

            // mock the customDecrypt function for invalid booking id
            commonHelpers.customDecrypt.mockResolvedValue({ status: true, decrypted: 1 });

            customerBookingService.confirmBooking(true);

            // mock response for success response
            commonHelpers.prepareResponse.mockResolvedValue(successResponse);
            const result = await customerBookingService.verifyTransaction(requestParams);
            // verify result
            expect(result.status_code).toBe(200);
            expect(result.code).toBe(200);
        });*/


    it('handle internal server error response', async () => {
        // mock verifyPayment function to get exeption
        paymentService.verifyPayment.mockRejectedValue(new Error('internal Server Error'));

        // mock response for internal server error
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await customerBookingService.verifyTransaction(requestParams);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});


//unit test cases for confirmPaymentAndBooking 
describe('unit testing for customerBookingService/confirmPaymentAndBooking', () => {
    const requestData = {
        payment_token: "",
        booking_id: "",
        payment_method: commonConstants.PAYMENT_METHOD.STRIPE,
    };

    it('handle bad request response', async () => {
        commonHelpers.customDecrypt.mockResolvedValue({ status: false, decrypted: 1 });

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.INVALID_BOOKING_ID;
        const response = await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        paymentService.retrivePaymentIntentAndPaymentBreakdown.mockResolvedValue(await response());

        const result  = await customerBookingService.confirmPaymentAndBooking(requestData, userData);
        // verify result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(224);
    });

    it('handle internal server error response', async () => {

        commonHelpers.customDecrypt.mockResolvedValue({ status: true, decrypted: 1 });

        paymentService.retrivePaymentIntentAndPaymentBreakdown.mockRejectedValue(new Error('Internal Server Error'));

        // mock response for internal server error
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await customerBookingService.confirmPaymentAndBooking(requestData, userData);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});

//unit test cases for sellTickets API
describe('unit testing for customerBookingService/sellTickets', () => {
    const requestData = {
        event_id: "lejRej",
        email: "buyer.customer@gmail.com",
        tickets: [{
            "ticket_id": "lejRej",
            "quantity": 1
        }]
    };

    it('handle response for bad request that occur during booking confirmation', async () => {
        // mock the decrypt function to get decrypted event id
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock the fetchEventDetails function to fetch event details
        customerBookingModel.fetchEventDetails.mockResolvedValue({
            organization_id: 1,
            start_date: '2024-08-01',
            end_date: '2024-09-30',
            start_at: '09:00:00',
            end_at: '14:30:00',
        });

        // mock the fetchDefaultCustomer function to fetch the default customer of the organization
        customerBookingModel.fetchDefaultCustomer.mockResolvedValue({ id: 2 });

        // mock the createUserBooking function to get booking id
        customerBookingModel.createUserBooking.mockResolvedValue(1);

        // mock the getBookedTickets to get booked ticket list
        customerBookingModel.getBookedTickets.mockResolvedValue([{ totalQuantity: 1, priceOfTicket: 100 }]);

        // mock insertTransactionAnduserTicketsAndUpdateBookings to make orpation failed
        customerBookingModel.insertTransactionAnduserTicketsAndUpdateBookings.mockResolvedValue(false);

        // prepare response for bad request
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.PENDING_BOOKING_UPDATE_FAILED;

        // mock bad request response
        commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await customerBookingService.sellTickets(requestData, userData);
        // verify result
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(192);
    });


    it('handle internal server error', async () => {
        // mock the decrypt function to get decrypted event id
        commonHelpers.decrypt.mockResolvedValue(1);

        // mock the fetchEventDetails function to get exeption for server error
        customerBookingModel.fetchEventDetails.mockRejectedValue(new Error('Internal Server Error'));

        // mock response for internal server error
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await customerBookingService.sellTickets(requestData, userData);
        // verify result
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);

    })

});