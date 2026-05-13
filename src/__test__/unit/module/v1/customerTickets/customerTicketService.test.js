import path from "path";
import { LocalStorage } from "node-localstorage";
import responseCodeConstant from "~/constants/responseCodeConstant";

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse;

// import the dependency
const container = require('~/dependency'),
    customerTicketsService = container.resolve("customerTicketsService"),
    customerTicketsModel = container.resolve("customerTicketsModel"),
    customerBookingModel = container.resolve("CustomerBookingModel"),
    Email = container.resolve("Email"),
    DateTimeUtil = container.resolve("DateTimeUtil"),
    commonHelpers = container.resolve("commonHelpers");


jest.mock('../../../../../modules/v1/customerTickets/models/customerTicketsModel');
jest.mock('../../../../../modules/v1/customer_booking/models/CustomerBookingModel');
jest.mock('../../../../../helpers/commonHelpers');
jest.mock('../../../../../libraries/Email');
jest.mock('../../../../../utils/logger');
jest.mock('../../../../../utils/DateTimeUtil');

const userData = { user_id: 1 };

// Created customerTicketsService function for getCustomerTicketList.
describe('unit testing for customerTicketsService/getCustomerTicketList', () => {

    // prepare requestData
    const requestData = {
        fetchTicketType: 1, //all
        transactionDate: null
    },
        ticketListData = [
            {
                currencyId: 1,
                amount: 100,
                processingFee: 50,
                totalAmount: 150,
                bookingId: 1,
                eventName: "new year event",
                startDate: "2025-12-31",
                endDate: "2026-01-01",
                eventStartAt: "20:00:00",
                eventEndAt: "01:30:00",
                eventType: 1,
                totalQuantity: 1,
                transactionType: 1,
                transactionDateTime: "30-12-2025",
                address: "1720 Battleground Ave, Greensboro, North Carolina, United States, 27408",
                latitude: 36.091875,
                longitude: -79.81297,
            }
        ];

    it('handle success response', async () => {
        await customerTicketsModel.fetchCustomerBookingList.mockResolvedValue(ticketListData);
        ticketListData[0].bookingId = "lejRej";
        await commonHelpers.encryptObjectKey.mockResolvedValue(ticketListData);
        const successResponseObj = { ...successResponse };
        successResponseObj.response = { ticketListData };
        await commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await customerTicketsService.getCustomerTicketList(requestData, userData);
        expect(result.code).toBe(200);
        expect(result).toHaveProperty('response');
        expect(result.response).toHaveProperty('ticketListData');
    });

    it('handle internal server error response', async () => {
        await customerTicketsModel.fetchCustomerBookingList.mockRejectedValue(new Error('Internal Server Error'));
        // Mocking commonHelpers.prepareResponse to get internal server error response code
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await customerTicketsService.getCustomerTicketList(requestData, userData);
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });

});


// Created customerTicketsService function for getCustomerTicketDetails.
describe('unit testing for customerTicketsService/getCustomerTicketDetails', () => {
    const requestData = { bookingId: 1 },
        ticketDetails = {
            eventId: 1,
            organizationId: 1,
            eventName: "new year event",
            address: "1720 Battleground Ave, Greensboro, North Carolina, United States, 27408",
            latitude: 36.091875,
            longitude: -79.81297,
            startDate: "2025-12-31",
            endDate: "2026-01-01",
            eventStartAt: "20:00:00",
            eventEndAt: "01:30:00",
            currencyId: 1,
            subTotal: 200,
            processingFee: 50,
            total: 250,
        },
        getTickets = [
            {
                ticketId: 1,
                eventTicketTypeId: 1,
                isShared: 0,
                sharedToEmail: null,
                isScanned: 0,
                scannedAt: null,
                ticketType: "Premium",
                totalPurchased: 2,
                totalAvailable: 2,
                totalShared: 0,
                ticketDescription: "This is premium ticket",
                priceOfTicket: 100
            }
        ],
        successResExample = {
            "bookingId": "lejRej",
            "eventName": "new year event",
            "address": "1720 Battleground Ave, Greensboro, North Carolina, United States, 27408",
            "startDate": "2025-12-31",
            "endDate": "2026-01-01",
            "eventStartAt": "20:00:00",
            "eventEndAt": "01:30:00",
            "grouppedTicketList": [
                {
                    "eventTicketTypeId": "lejRej",
                    "ticketType": "Premium",
                    "totalPurchased": 1,
                    "totalAvailable": 1,
                    "totalShared": 1,
                    "ticketDescription": "This is premium ticket",
                    "priceOfTicket": 100,
                    "ticketList": [
                        {
                            "isShared": 0,
                            "sharedToEmail": "johndoe@gmail.com",
                            "sharedAt": null,
                            "isScanned": 0,
                            "scannedAt": null,
                            "qrSecretCode": "{\"ticketId\":\"bd09545b2e431c106b3c3fda549393c8c462fae30d56512d46d01192d86443cb\",\"eventId\":\"lejRej\",\"organizationId\":\"vbmOeY\"}",
                            "eventTicketTypeId": "lejRej",
                            "ticketId": "lejRej"
                        }
                    ]
                }
            ],
            "paymentBreakdown": {
                "currencyId": 1,
                "subTotal": 100,
                "processingFee": 50,
                "total": 150
            }
        };

    it('handle if booking not found', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await customerTicketsModel.fetchCustomerTicketDetails.mockResolvedValue(false);
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.TICKET_DETAIL_NOT_FOUND;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await customerTicketsService.getCustomerTicketDetails(requestData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.TICKET_DETAIL_NOT_FOUND);
    });

    it('handle if tickets not found', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await customerTicketsModel.fetchCustomerTicketDetails.mockResolvedValue(ticketDetails);
        await customerTicketsModel.fetchCustomerTicketList.mockResolvedValue([]);
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.TICKET_DETAIL_NOT_FOUND;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await customerTicketsService.getCustomerTicketDetails(requestData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.TICKET_DETAIL_NOT_FOUND);
    });

    it('handle success response', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await customerTicketsModel.fetchCustomerTicketDetails.mockResolvedValue(ticketDetails);
        await customerTicketsModel.fetchCustomerTicketList.mockResolvedValue(getTickets);
        await commonHelpers.getTicketQrData.mockResolvedValue("bd09545b2e431c106b3c3fda549393c8c462fae30d56512d46d01192d86443cb");
        const successResponseObj = { ...successResponse };
        successResponseObj.response = successResExample;
        await commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await customerTicketsService.getCustomerTicketDetails(requestData);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(200);
        expect(result.response).toHaveProperty('grouppedTicketList');
        expect(result.response).toHaveProperty('paymentBreakdown');
    });

    it('handle internal server error', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await customerTicketsModel.fetchCustomerTicketDetails.mockRejectedValue(new Error('internal server error'));
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await customerTicketsService.getCustomerTicketDetails(requestData);
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});


// Created customerTicketsService function for shareTicket.
describe('unit testing for customerTicketsService/shareTicket', () => {
    const requestData = {
        bookingId: "lejRej",
        ticketIds: 'lejRej',
        email: 'johnDoe@gmail.com',
        startDate: "2025-12-31",
        endDate: "2026-01-01",
        eventStartAt: "20:00:00",
        eventEndAt: "01:30:00",
    };

    it('handle response if ticket not available to share', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await commonHelpers.decrypt.mockResolvedValue(1);
        await customerTicketsModel.fetchAvailableSpecificTickets.mockResolvedValue([{ ticketId: 1 }, { ticketId: 2 }])
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.TICKET_NOT_AVAILABLE;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await customerTicketsService.shareTicket(requestData, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(209);
    });

    it('handle response if event not found', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await commonHelpers.decrypt.mockResolvedValue(1);
        await customerTicketsModel.fetchAvailableSpecificTickets.mockResolvedValue([{ ticketId: 1 }]);
        await customerBookingModel.fetchEventDetails.mockResolvedValue(false);

        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.EVENT_NOT_FOUND;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await customerTicketsService.shareTicket(requestData, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.EVENT_NOT_FOUND);
    });

    it('handle response if ticket shared but DB updation opration failed ', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await commonHelpers.decrypt.mockResolvedValue(1);
        await customerTicketsModel.fetchAvailableSpecificTickets.mockResolvedValue([{
            ticketId: 1,
            eventId: 1,
            ticketType: "Premium"
        }]);
        await customerBookingModel.fetchEventDetails.mockResolvedValue({
            organization_id: 1,
            event_name: 'new year event',
            start_date: '2025-12-31',
            end_date: '2026-01-01',
            start_at: '20:00:00',
            end_at: '01:30:00',
            address: '1720 Battleground Ave, Greensboro, North Carolina, United States, 27408',
        });

        await DateTimeUtil.changeFormat.mockResolvedValue("Tuesday, Dec 31, 2025");
        await DateTimeUtil.changeFormat.mockResolvedValue("Wednesday, Jan 01, 2026");
        await DateTimeUtil.changeTimeFormat.mockResolvedValue("08:00 PM");
        await DateTimeUtil.changeTimeFormat.mockResolvedValue("01:30 AM");
        await commonHelpers.getTicketQrData.mockResolvedValue('bd09545b2e431c106b3c3fda549393c8c462fae30d56512d46d01192d86443cb');
        await commonHelpers.generateQR.mockResolvedValue('generatedQrCode');
        await commonHelpers.generatePDF.mockResolvedValue('<Buffer 25 50 44 46 2d 31 2e 34 0a 25 d3 eb e9 e1 0a 31 20 30 20 6f 62 6a ... 35464 more bytes>')
        await customerTicketsModel.getUserDetails.mockResolvedValue({"username": "john doe"})
        await Email.sendEmail.mockResolvedValue({status:true});

        await customerTicketsModel.updateSharedTicketDetail.mockResolvedValue(false)
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.SHARED_TICKET_UPDATE_FAILED;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await customerTicketsService.shareTicket(requestData, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.SHARED_TICKET_UPDATE_FAILED);
    });

    it('handle response if falied to send email', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await commonHelpers.decrypt.mockResolvedValue(1);
        await customerTicketsModel.fetchAvailableSpecificTickets.mockResolvedValue([{
            ticketId: 1,
            eventId: 1,
            ticketType: "Premium"
        }]);
        await customerBookingModel.fetchEventDetails.mockResolvedValue({
            organization_id: 1,
            event_name: 'new year event',
            start_date: '2025-12-31',
            end_date: '2026-01-01',
            start_at: '20:00:00',
            end_at: '01:30:00',
            address: '1720 Battleground Ave, Greensboro, North Carolina, United States, 27408',
        });

        await DateTimeUtil.changeFormat.mockResolvedValue("Tuesday, Dec 31, 2025");
        await DateTimeUtil.changeFormat.mockResolvedValue("Wednesday, Jan 01, 2026");
        await DateTimeUtil.changeTimeFormat.mockResolvedValue("08:00 PM");
        await DateTimeUtil.changeTimeFormat.mockResolvedValue("01:30 AM");
        await commonHelpers.getTicketQrData.mockResolvedValue('bd09545b2e431c106b3c3fda549393c8c462fae30d56512d46d01192d86443cb');
        await commonHelpers.generateQR.mockResolvedValue('generatedQrCode');
        await commonHelpers.generatePDF.mockResolvedValue('<Buffer 25 50 44 46 2d 31 2e 34 0a 25 d3 eb e9 e1 0a 31 20 30 20 6f 62 6a ... 35464 more bytes>')
        await customerTicketsModel.getUserDetails.mockResolvedValue({"username": "john doe"})
        await Email.sendEmail.mockResolvedValue({status:false});
        
        const badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.EMAIL_SEND_FAIL;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await customerTicketsService.shareTicket(requestData, userData);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.EMAIL_SEND_FAIL);
    });

    it('handle response if ticket shared successfully ', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await commonHelpers.decrypt.mockResolvedValue(1);
        await customerTicketsModel.fetchAvailableSpecificTickets.mockResolvedValue([{
            ticketId: 1,
            eventId: 1,
            ticketType: "Premium"
        }]);
        await customerBookingModel.fetchEventDetails.mockResolvedValue({
            organization_id: 1,
            event_name: 'new year event',
            start_date: '2025-12-31',
            end_date: '2026-01-01',
            start_at: '20:00:00',
            end_at: '01:30:00',
            address: '1720 Battleground Ave, Greensboro, North Carolina, United States, 27408',
        });

        await DateTimeUtil.changeFormat.mockResolvedValue("Tuesday, Dec 31, 2025");
        await DateTimeUtil.changeFormat.mockResolvedValue("Wednesday, Jan 01, 2026");
        await DateTimeUtil.changeTimeFormat.mockResolvedValue("08:00 PM");
        await DateTimeUtil.changeTimeFormat.mockResolvedValue("01:30 AM");
        await commonHelpers.getTicketQrData.mockResolvedValue('bd09545b2e431c106b3c3fda549393c8c462fae30d56512d46d01192d86443cb');
        await commonHelpers.generateQR.mockResolvedValue('generatedQrCode');
        await commonHelpers.generatePDF.mockResolvedValue('<Buffer 25 50 44 46 2d 31 2e 34 0a 25 d3 eb e9 e1 0a 31 20 30 20 6f 62 6a ... 35464 more bytes>')
        await customerTicketsModel.getUserDetails.mockResolvedValue({"username": "john doe"})
        await Email.sendEmail.mockResolvedValue({status:true});

        await customerTicketsModel.updateSharedTicketDetail.mockResolvedValue(true);
        const getTicketAval = await customerTicketsModel.checkTicketAvailability.mockResolvedValue({ totalAvailable: 0, totalShared: 1 })
        const successResponseObj = { ...successResponse };
        successResponseObj.response = await getTicketAval();
        await commonHelpers.prepareResponse.mockResolvedValue(successResponseObj);

        const result = await customerTicketsService.shareTicket(requestData, userData);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(responseCodeConstant.SUCCESS);
    });

    it('handle internal server error ', async () => {
        await commonHelpers.decrypt.mockResolvedValue(1);
        await commonHelpers.decrypt.mockResolvedValue(1);
        await customerTicketsModel.fetchAvailableSpecificTickets.mockRejectedValue(new Error('Internal server error'));
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await customerTicketsService.shareTicket(requestData, userData);
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(500);
    });
});
