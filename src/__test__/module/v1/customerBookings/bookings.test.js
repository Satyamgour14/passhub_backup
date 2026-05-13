import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";
import commonConstants from "~/constants/commonConstants";

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    customerSignupDetails = JSON.parse(localStorage.getItem('authUserData')).customerSignupDetails,
    organizerSignupDetails = JSON.parse(localStorage.getItem('authUserData')).organizerSignupDetails,
    encryptedId = JSON.parse(localStorage.getItem('encryptedId'));


describe('Customer bookings module test cases', () => {
    // declear variables
    let bookingId, freeEventBookingId, customerToken;
    var sellTicketParams = {
        "skipSendEmail": true,
        "email": "buyer@mailinator.com",
        "event_id": encryptedId.eventId,
        "startDate": "2024-11-05",
        "endDate": "2024-11-10",
        "startAt": "11:00:00",
        "endAt": "15:30:00",
        "tickets": JSON.stringify([{ "ticket_id": encryptedId.seven, "quantity": 2 }]),
    }

    // Test cases for add-tickets API 
    test('test endpoint /bookings/customer/tickets when any header missing or entered wrong', async () => {
        const response = await request(app).post('/v1/bookings/customer/tickets').set({}),
            resBody = response.body;
        expect(resBody.code).toBe(100);
        expect(resBody).toHaveProperty('errors');
    });

    test('test endpoint /bookings/customer/tickets when user access token is empty', async () => {
        const response = await request(app).post('/v1/bookings/customer/tickets').set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(103);
    });

    // set customer token in the headers
    test('login with customer user to set new token in headers', async () => {
        let sendData = {
            email: customerSignupDetails.email,
            password: customerSignupDetails.password
        };

        const response = await request(app).post('/v1/customer/login').set(apiHeader).send(sendData),
            resBody = response.body;

        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('token');
        customerToken = resBody.data.token;
        apiHeader['access-token'] = customerToken
    });

    test('test endpoint /bookings/customer/tickets when do not provide any parameters', async () => {
        const response = await request(app).post('/v1/bookings/customer/tickets').set(apiHeader).send({}),
            resBody = response.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /bookings/customer/tickets when provide invalid ticket json object', async () => {
        const reqBody = {
            'payment_method': 1,
            'event_id': encryptedId.eventId,
            'tickets': {}
        }
        const response = await request(app).post('/v1/bookings/customer/tickets').set(apiHeader).send(reqBody),
            resBody = response.body;
        expect(resBody.code).toBe(128);
    });

    test('test endpoint /bookings/customer/tickets when provide invalid tickets key name', async () => {
        const reqBody = {
            'payment_method': 1,
            'event_id': encryptedId.eventId,
            'tickets': JSON.stringify([{ "ticket_ID": encryptedId.two, "quantity": 4 }])
        }
        const response = await request(app).post('/v1/bookings/customer/tickets').set(apiHeader).send(reqBody),
            resBody = response.body;
        expect(resBody.code).toBe(129);
    });

    test('test endpoint /bookings/customer/tickets when provide invalid minimum purchase quantity', async () => {
        const reqBody = {
            'payment_method': 1,
            'event_id': encryptedId.eventId,
            'tickets': JSON.stringify([{ "ticket_id": encryptedId.two, "quantity": 0 }])
        }
        const response = await request(app).post('/v1/bookings/customer/tickets').set(apiHeader).send(reqBody),
            resBody = response.body;
        expect(resBody.code).toBe(133);
    });

    test('test endpoint /bookings/customer/tickets when quantity not available', async () => {
        const reqBody = {
            'payment_method': 1,
            'event_id': encryptedId.eventId,
            'tickets': JSON.stringify([{ "ticket_id": encryptedId.two, "quantity": 100 }])
        }
        const response = await request(app).post('/v1/bookings/customer/tickets').set(apiHeader).send(reqBody),
            resBody = response.body;
        expect(resBody.code).toBe(226);
    });

    /*booking flow complete for free event - start*/

    // add tickets
    test(`test endpoint /bookings/customer/tickets when free event's ticket hold successfully`, async () => {
        const reqBody = {
            'payment_method': 1,
            'event_id': encryptedId.three,
            'tickets': JSON.stringify([{ "ticket_id": encryptedId.five, "quantity": 2 }])
        }
        const response = await request(app).post('/v1/bookings/customer/tickets').set(apiHeader).send(reqBody),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('bookingId');
        expect(resBody.data).toHaveProperty('paymentBreakdown');

        freeEventBookingId = resBody.data.bookingId;
    });

    // confirm hold tickets
    test('test endpoint /bookings when do not provide any parameters', async () => {
        const response = await request(app).post('/v1/bookings').set(apiHeader).send({}),
            resBody = response.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /bookings when provide invalid booking id', async () => {
        const reqBody = {
            "event_id": encryptedId.three,
            "payment_method": commonConstants.EVENT.TYPE.FREE,
            "booking_id": "invalidBookingId"
        }

        const response = await request(app).post('/v1/bookings').set(apiHeader).send(reqBody),
            resBody = response.body;
        expect(resBody.code).toBe(224);
    });

    test('test endpoint /bookings when when use stripe payment gateway but payment_token not provided', async () => {
        const reqBody = {
            "event_id": encryptedId.three,
            "payment_method": commonConstants.PAYMENT_METHOD.STRIPE,
            "booking_id": "invalidBookingId"
        }

        const response = await request(app).post('/v1/bookings').set(apiHeader).send(reqBody),
            resBody = response.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /bookings when provide correct parameters for free event and confirm the booking', async () => {
        const reqBody = {
            "event_id": encryptedId.three,
            "payment_method": commonConstants.EVENT.TYPE.FREE,
            "booking_id": freeEventBookingId
        }
        const response = await request(app).post('/v1/bookings').set(apiHeader).send(reqBody),
            resBody = response.body;
        expect(resBody.code).toBe(200);
    });

    /*booking flow complete for free event - end*/


    /* booking flow for paid event */
    test('test endpoint /bookings/customer/tickets when ticket hold successfully', async () => {
        const reqBody = {
            'payment_method': 1,
            'event_id': encryptedId.eventId,
            'tickets': JSON.stringify([{ "ticket_id": encryptedId.two, "quantity": 4 }])
        }
        const response = await request(app).post('/v1/bookings/customer/tickets').set(apiHeader).send(reqBody),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('bookingId');
        expect(resBody.data).toHaveProperty('paymentBreakdown');

        bookingId = resBody.data.bookingId;
    });

    test('test endpoint /bookings/customer/tickets when try to update ticket hold quantity but booking id invalid', async () => {
        const reqBody = {
            'payment_method': 1,
            'event_id': encryptedId.eventId,
            'booking_id': `${bookingId}MakeItInvalid`,
            'tickets': JSON.stringify([{ "ticket_id": encryptedId.two, "quantity": 2 }])
        }

        const response = await request(app).post('/v1/bookings/customer/tickets').set(apiHeader).send(reqBody),
            resBody = response.body;
        expect(resBody.code).toBe(224);
    });

    test('test endpoint /bookings/customer/tickets when ticket hold quantity update successfully', async () => {
        const reqBody = {
            'payment_method': 1,
            'event_id': encryptedId.eventId,
            'booking_id': bookingId,
            'tickets': JSON.stringify([{ "ticket_id": encryptedId.two, "quantity": 2 }])
        }

        const response = await request(app).post('/v1/bookings/customer/tickets').set(apiHeader).send(reqBody),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('bookingId');
        expect(resBody.data).toHaveProperty('paymentBreakdown');
        // assign new dycrypted booking id
        bookingId = resBody.data.bookingId;
    });

    test('test endpoint /bookings/customer/tickets when tickets are pending and not provide booking id for update quantity', async () => {
        const reqBody = {
            'payment_method': 1,
            'event_id': encryptedId.eventId,
            'tickets': JSON.stringify([{ "ticket_id": encryptedId.two, "quantity": 1 }, { "ticket_id": encryptedId.seven, "quantity": 1 }])
        }

        const response = await request(app).post('/v1/bookings/customer/tickets').set(apiHeader).send(reqBody),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('bookingId');
        expect(resBody.data).toHaveProperty('paymentBreakdown');
        // assign new dycrypted booking id
        bookingId = resBody.data.bookingId;
    });


    // Test cases for get-payment-breakdown API
    test('test endpoint /bookings/paymentBreakdown when do not provide any parameters', async () => {
        const response = await request(app).get('/v1/bookings/paymentBreakdown?').set(apiHeader),
            resBody = response.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /bookings/paymentBreakdown when provide invalid booking id', async () => {
        const response = await request(app).get(`/v1/bookings/paymentBreakdown?event_id=${encryptedId.eventId}&payment_method=${commonConstants.PAYMENT_METHOD.CHAPA}&booking_id=invaidBookingId`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(224);
    });

    test('test endpoint /bookings/paymentBreakdown when provide invalid event id', async () => {
        const response = await request(app).get(`/v1/bookings/paymentBreakdown?event_id=${encryptedId.invalidEventId}&payment_method=${commonConstants.PAYMENT_METHOD.CHAPA}&booking_id=${bookingId}`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(145);
    });

    test('test endpoint /bookings/paymentBreakdown when payment breakdown fetch successfully', async () => {
        const response = await request(app).get(`/v1/bookings/paymentBreakdown?event_id=${encryptedId.eventId}&payment_method=${commonConstants.PAYMENT_METHOD.CHAPA}&booking_id=${bookingId}`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody).toHaveProperty('data');
        expect(resBody.data).toHaveProperty('subtotal');
        expect(resBody.data).toHaveProperty('processingFee');
        expect(resBody.data).toHaveProperty('total');
    });


    // Test cases for delete-pending bookings
    test('test endpoint /bookings/customer/tickets/{bookingId} when enter invalid booking id', async () => {
        const response = await request(app).delete(`/v1/bookings/customer/tickets/invalidBookingIdProvided`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(224);
    });

    test('test endpoint /bookings/customer/tickets/{bookingId} when enter valid booking id', async () => {
        const response = await request(app).delete(`/v1/bookings/customer/tickets/${bookingId}`).set(apiHeader),
            resBody = response.body;
        expect(resBody.code).toBe(200);
    });


    // Test cases for initiate payment
    test('test endpoint /bookings/customer/tickets create new bookings to test other API', async () => {
        const reqBody = {
            'payment_method': 1,
            'event_id': encryptedId.eventId,
            'tickets': JSON.stringify([{ "ticket_id": encryptedId.two, "quantity": 2 }, { "ticket_id": encryptedId.seven, "quantity": 3 }])
        }

        const response = await request(app).post('/v1/bookings/customer/tickets').set(apiHeader).send(reqBody),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('bookingId');
        expect(resBody.data).toHaveProperty('paymentBreakdown');
        // assign new dycrypted booking id
        bookingId = resBody.data.bookingId;
    });

    test('test endpoint /bookings/initiatePayment when do not provide any params', async () => {
        const response = await request(app).post('/v1/bookings/initiatePayment').set(apiHeader).send({}),
            resBody = response.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /bookings/initiatePayment when provide invalid booking id', async () => {
        const sendData = {
            'payment_method': commonConstants.PAYMENT_METHOD.STRIPE,
            'payment_source_id': "",
            'booking_id': "provideInvalidBookingId"
        }
        const response = await request(app).post('/v1/bookings/initiatePayment').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(224);
    });

    test('test endpoint /bookings/initiatePayment when provide valid booking id but card not added by customer', async () => {
        const sendData = {
            'payment_method': commonConstants.PAYMENT_METHOD.STRIPE,
            'payment_source_id': "",
            'booking_id': bookingId
        }
        const response = await request(app).post('/v1/bookings/initiatePayment').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(187);
    });

    test('test endpoint /bookings/initiatePayment when use stripe payment gateway but payment_source_id(cardId) not provided', async () => {
        const sendData = {
            'payment_method': commonConstants.PAYMENT_METHOD.STRIPE,
            'booking_id': bookingId
        }
        const response = await request(app).post('/v1/bookings/initiatePayment').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody).toHaveProperty("message");
    });

    test('test endpoint /bookings/initiatePayment when payment initilize with chapa payment gateway', async () => {
        const sendData = {
            'payment_method': commonConstants.PAYMENT_METHOD.CHAPA,
            'booking_id': bookingId
        }
        const response = await request(app).post('/v1/bookings/initiatePayment').set(apiHeader).send(sendData),
            resBody = response.body;
        /*expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty("checkoutUrl");
        // set checkoutUrl in variable
        checkoutUrl = resBody.data.checkoutUrl;*/
    });


    /* sell tickets */
    // scanner token required for sell tickts
    test('login in scanner app to set new token in headers for sell tickets API', async () => {
        const reqBody = {
            email: organizerSignupDetails.email,
            password: organizerSignupDetails.password
        };

        const response = await request(app).post('/v1/scanner/login').set(apiHeader).send(reqBody),
            resBody = response.body;
        expect(resBody.code).toBe(200);
        expect(resBody.data).toHaveProperty('token');
        apiHeader['access-token'] = resBody.data.token;
    });

    test('test endpoint /scanner/sellTickets when do not provide any parameters', async () => {
        const response = await request(app).post('/v1/scanner/sellTickets').set(apiHeader).send({}),
            resBody = response.body;
        expect(resBody).toHaveProperty('message');
    });

    test('test endpoint /scanner/sellTickets when provided event id not exist', async () => {
        let sendData = { ...sellTicketParams };
        sendData.event_id = encryptedId.idNotExistInDB;
        const response = await request(app).post('/v1/scanner/sellTickets').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(145);
    });

    test('test endpoint /scanner/sellTickets when customer user try to sell tickets', async () => {
        let checkHeader = { ...apiHeader };
        checkHeader['access-token'] = customerToken;
        const response = await request(app).post('/v1/scanner/sellTickets').set(checkHeader).send(sellTicketParams),
            resBody = response.body;
        expect(resBody.code).toBe(121);
    });

    test('test endpoint /scanner/sellTickets when ticket object is not valid json', async () => {
        let sendData = { ...sellTicketParams };
        sendData.tickets = [{ "ticket_id": encryptedId.seven, "quantity": 5 }];
        const response = await request(app).post('/v1/scanner/sellTickets').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(128);
    });

    test('test endpoint /scanner/sellTickets when ticket quantity exceeds the maximum allowed per person', async () => {
        let sendData = { ...sellTicketParams };
        sendData.tickets = JSON.stringify([{ "ticket_id": encryptedId.seven, "quantity": 15 }]);

        const response = await request(app).post('/v1/scanner/sellTickets').set(apiHeader).send(sendData),
            resBody = response.body;
        expect(resBody.code).toBe(181);
    });

    test('test endpoint /scanner/sellTickets when ticket sell successfully', async () => {
        const response = await request(app).post('/v1/scanner/sellTickets').set(apiHeader).send(sellTicketParams),
            resBody = response.body;
        expect(resBody.code).toBe(200);
    });


});