import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
import folderConstants from "~/constants/folderConstants";

const path = require('path');
import fs from 'fs';
import Handlebars from 'handlebars';

/**
 * creating OrganizerModel object for access the database 
 */
class customerBookingService {

    constructor({ CustomerBookingModel, logger, commonHelpers, DateTimeUtil, AzureBlobStorage, Email, AzureKeyVault, cardModel, paymentService }) {
        this.customerBookingModel = CustomerBookingModel;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.DateTimeUtil = DateTimeUtil;
        this.AzureBlobStorage = AzureBlobStorage;
        this.Email = Email;
        this.AzureKeyVault = AzureKeyVault;
        this.cardModel = cardModel;
        this.paymentService = paymentService;
    }

    // prepareTicketsArrayToInsertInDB service function use to prepare users tickets array to insert into DB
    async prepareTicketsArrayToInsertInDB(ticketsArray, userData) {
        try {
            const currentTime = this.DateTimeUtil.getCurrentDateTime();

            // set default values if email not coming in userData to share tickets
            const sharedEmail = !userData.email ? "" : userData.email;
            const isSharedStatus = !userData.email ? commonConstants.TICKET.IS_SHARE.NO : commonConstants.TICKET.IS_SHARE.YES;
            const sharedAt = !userData.email ? "" : currentTime;

            let ticketArray = [];
            for (const elementObj of ticketsArray) {
                for (let i = 0; i < elementObj.totalQuantity; i++) {

                    // save tickets in user tickets table
                    let ticketObj = {
                        'bookedBy': userData.user_id,
                        'qrCodeFilename': "",
                        'eventId': elementObj.eventId,
                        'eventTicketTypeId': elementObj.eventTicketTypeId,
                        'isShared': isSharedStatus,
                        'sharedToEmail': sharedEmail,
                        'sharedAt': sharedAt
                    }

                    ticketArray.push(ticketObj);
                }
            }
            // return prepared ticket array
            return ticketArray;

        } catch (error) {
            this.logger.error("Error in prepareTicketsArrayToInsertInDB:", error);
            return error;
        }
    }


    /**
     * This function validate: Json-object, key-name, min-purchese-quantity, valid-ticket etc.
     * also return total-amount and prepared ticket-array
     * @param {*} ticketJsonObject 
     * @param {*} eventId 
     * @param {*} userId 
     * @returns 
     */
    async validateTicketJsonObject(ticketJsonObject, eventId) {
        try {
            // checking valid json tickets
            const isValidJson = await this.commonHelpers.isValidJson(ticketJsonObject);
            if (!isValidJson) {
                // set response if tickets not in valid format.
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_NOT_JSON_FORMAT');
            }

            // convert json data into array object
            const ticketsArray = JSON.parse(ticketJsonObject);
            let userTicketsData = [];

            let totalTicketQuantity = 0;

            // validate tickets data
            for (const ticket of ticketsArray) {

                // checking ticket fields
                if (ticket.ticket_id === undefined || ticket.quantity === undefined) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TICKET_KEY');
                }

                if (ticket.quantity <= commonConstants.TICKET.MIN_QUANTITY) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_MIN_TICKET_QUANTITY');
                }

                // decrypt ticket id
                ticket.ticket_id = this.commonHelpers.decrypt(ticket.ticket_id);


                let ticketData = {
                    'eventId': eventId,
                    'eventTicketTypeId': ticket.ticket_id,
                    'totalQuantity': ticket.quantity,
                }
                userTicketsData.push(ticketData);

                totalTicketQuantity = (totalTicketQuantity + ticket.quantity)
            }

            // checking total tickets booking quantity grater than allow max ticket purchase limit
            if (totalTicketQuantity > commonConstants.TICKET.MAX_PURCHASE_LIMIT) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_QUANTITY_GRATER_THAN_ALLOW_TICKET_QUANTITY');
            }

            return {
                'userTicketsData': userTicketsData
            };

        } catch (error) {
            this.logger.error('error in validateTicketJsonObject:', error);
            return false
        }
    }


    /**
     * prepare response based on stored procedure response
     * @param {*} procedureResponse 
     * @returns 
     */
    async prepareResponseBasedOnSPResponse(procedureResponse) {
        let responseCode;
        switch (procedureResponse.messageCode) {
            case 'REQUESTED_QUANTITY_EXCEED_REMAINING_QUANTITY':
            case 'INACTIVE_TICKETS_STATUS':
            case 'TICKET_BOOKING_FAILED':
            case 'TICKET_QUANTITY_GRATER_THAN_ALLOW_PER_PERSON_MAX_QUANTITY':
        
                responseCode = procedureResponse.messageCode;
            break;
            default:
                responseCode = 'TICEKT_NOT_AVAILABLE';
                break;
        }
        
        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, responseCode); 
    }


    // addTickets Service method use to create pending booking with tickets quantity
    async addTickets(requestData, userData, reqHeaders) {
        try {
            // decrypt event_id and ticket_id
            const eventId = this.commonHelpers.decrypt(requestData.event_id);

            //validate tickets json object 
            const validationResult = await this.validateTicketJsonObject(requestData.tickets, eventId)
            if (validationResult.status_code === StatusCodes.BAD_REQUEST) {
                return validationResult;
            }

            if (!requestData.booking_id) {
                // fetch pending booking id
                const pendingBookingData = await this.customerBookingModel.fetchPendingBookingId(userData.user_id);
                if (pendingBookingData) {
                    requestData.booking_id = await this.commonHelpers.customEncrypt(`${pendingBookingData.booking_id}`);
                }
            }

            const userBookingsData = {
                'userId': userData.user_id,
                'bookingStatus': commonConstants.TICKET.BOOKING_STATUS_PENDING,
                'ticketsHoldFrom': this.DateTimeUtil.getCurrentDateTime()
            }
            const userTicketsData = validationResult.userTicketsData;

            let pendingTicketsList = [];
            if (requestData.booking_id) {
                let bookingIdDecrypted = await this.commonHelpers.customDecrypt(requestData.booking_id);
                if (!bookingIdDecrypted.status) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "INVALID_BOOKING_ID");
                }

                userBookingsData.bookingId = parseInt(bookingIdDecrypted.decrypted);

                // fetch customer pending tickets list
                pendingTicketsList = await this.customerBookingModel.deleteOrFetchPendingTicketBookings(userBookingsData.bookingId);
            }

            // insert/update user's pending bookings
            const createUserBookingResponse = await this.customerBookingModel.createUserBooking(userBookingsData, userTicketsData, pendingTicketsList);

            if (!createUserBookingResponse.status) {
                // return response based on stored procedures response
                return await this.prepareResponseBasedOnSPResponse(createUserBookingResponse);
            }

            var bookingIdEncrypted = await this.commonHelpers.customEncrypt(`${createUserBookingResponse.bookingId}`);


            const response = {
                bookingId: bookingIdEncrypted
            }

            let breakdownQuery = {
                'userId': userData.user_id,
                'eventId': requestData.event_id,
                'bookingId': bookingIdEncrypted,
                'userLanguage': reqHeaders[commonConstants.HEADER_KEY.LANGUAGE]
            }

            // get payment breakdown
            const paymentBreakdown = await this.paymentService.getPaymentBreakdown(breakdownQuery, requestData.payment_method);
            if (paymentBreakdown.status_code === StatusCodes.BAD_REQUEST) {
                return paymentBreakdown;
            }

            response.paymentBreakdown = paymentBreakdown;

            return this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS", response);

        } catch (error) {
            this.logger.error("Error in addTickets:", error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR");
        }
    }


    // deletePendingTicket Service method use for delete pending tickets
    async deletePendingTicket(bookingId) {
        try {

            let bookingIdDecrypted = await this.commonHelpers.customDecrypt(bookingId);
            if (!bookingIdDecrypted.status) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "INVALID_BOOKING_ID");
            }

            bookingId = parseInt(bookingIdDecrypted.decrypted);

            // deleteing pending tickets
            await this.customerBookingModel.deleteOrFetchPendingTicketBookings(bookingId, 1);
            return this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS");

        } catch (error) {
            this.logger.error("Error in deletePendingTicket:", error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR");
        }
    }


    // createPaymentIntent Service method use to create payment intent and return intent id
    async initiatePayment(requestData, userData, reqHeaders) {
        try {
            // get customer pending tickets
            const bookingIdDecrypt = await this.commonHelpers.customDecrypt(requestData.booking_id);
            if (!bookingIdDecrypt.status) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_BOOKING_ID');
            }

            const getPendingTickets = await this.customerBookingModel.fetchCustomerPendingTickets(bookingIdDecrypt.decrypted);

            // return response if pending tickets not found
            if (!getPendingTickets) {
                return this.commonHelpers.prepareResponse(StatusCodes.OK, "PENDING_TICKETS_NOT_FOUND");
            }

            // check ticket hold time
            const getTimeDiffrence = this.DateTimeUtil.getDifferenceInMinutes(getPendingTickets.tickets_hold_from);
            if (getTimeDiffrence > Number(process.env.TICKET_HOLDING_MINUTES)) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_HOLDING_TIME_OUT');
            }

            // set encrypted event id in request data
            requestData.event_id = await this.commonHelpers.encrypt(getPendingTickets.event_id);
            userData.language = reqHeaders[commonConstants.HEADER_KEY.LANGUAGE];
            const responseData = await this.paymentService.initiatePayment(requestData, userData, getPendingTickets);

            if (responseData.status_code === StatusCodes.BAD_REQUEST) {
                return responseData;
            }

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS", responseData);

        } catch (error) {
            this.logger.error("Error in initiatePayment:", error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR");
        }
    }


    // confirmPaymentAndBooking Service method perform DB opration for make booking confirm after payment
    async confirmPaymentAndBooking(requestData, userData, reqHeaders) {
        try {
            let transationKey = requestData.payment_token ? requestData.payment_token : null;

            const bookingIdDecrypt = await this.commonHelpers.customDecrypt(requestData.booking_id);
            if (!bookingIdDecrypt.status) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_BOOKING_ID');
            }
            const decryptedBookingId = bookingIdDecrypt.decrypted;
            userData.language = reqHeaders[commonConstants.HEADER_KEY.LANGUAGE];
            const retriveIntentResult = await this.paymentService.retrivePaymentIntentAndPaymentBreakdown(requestData, userData);
            if (retriveIntentResult.status_code === StatusCodes.BAD_REQUEST) {
                return retriveIntentResult;
            }

            // prepare booking data
            const bookingData = {
                userId: userData.user_id,
                paymentMethod: requestData.payment_method,
                transationKey: transationKey,
                bookingId: decryptedBookingId
            }

            const result = await this.confirmBooking(bookingData, retriveIntentResult.paymentBreakdown);

            if (!result) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_BOOKING_FAILED');
            }

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in confirmPaymentAndBooking:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR");
        }
    }

    // sellTicket Service method handling ticket door purches flow
    async sellTickets(requestData, userData) {
        try {

            // checking is set required key in env
            if (!process.env.APP_NAME) {
                throw new Error('APP_NAME is not defined in the env file');
            }
            if (!process.env.SENDING_EMAIL_LOGO_PATH) {
                throw new Error('SENDING_EMAIL_LOGO_PATH is not defined in the env file');
            }

            if (!process.env.SENDING_PDF_LOGO_PATH) {
                throw new Error('SENDING_PDF_LOGO_PATH is not defined in the env file');
            }

            // decrypt event id
            const eventId = this.commonHelpers.decrypt(requestData.event_id);

            // checking is event id exist
            const eventDetails = await this.customerBookingModel.fetchEventDetails(eventId);
            if (!eventDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_NOT_FOUND');
            }

            // checking the event belong to the organization
            if (eventDetails.organization_id !== userData.organization_id) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'UNAUTHORIZED_ACCESS');
            }

            //validate tickets json object 
            const validationResult = await this.validateTicketJsonObject(requestData.tickets, eventId)
            if (validationResult.status_code === StatusCodes.BAD_REQUEST) {
                return validationResult;
            }

            const ticketsArray = validationResult.userTicketsData;

            // fetch orgaizations default customer
            const defaultCustomer = await this.customerBookingModel.fetchDefaultCustomer(userData.organization_id);

            const userBookingsData = {
                'userId': defaultCustomer.id,
                'bookingStatus': commonConstants.TICKET.BOOKING_STATUS_PENDING,
                'ticketsHoldFrom': this.DateTimeUtil.getCurrentDateTime()
            }

            // save users tickets in users_booking & bookings table
            let createUserBookingResponse = await this.customerBookingModel.createUserBooking(userBookingsData, ticketsArray);
            if (!createUserBookingResponse.status) {

                // return response based on stored procedures response
                return await this.prepareResponseBasedOnSPResponse(createUserBookingResponse);
            }

            const bookingId = createUserBookingResponse.bookingId;

            // get booked tickets by booking ID
            const getBookedTicketsList = await this.customerBookingModel.getBookedTickets(bookingId);

            // calculate total amount inside forEach loop
            let totalAmount = 0
            getBookedTicketsList.forEach(bookings => {
                totalAmount = totalAmount + (bookings.totalQuantity * bookings.priceOfTicket)
            });

            // prepare user transaction object
            const userTransactionObj = {
                'userId': userData.user_id,
                'transactionType': commonConstants.TRANSACTION_TYPE.SELL_TICKET,
                'amount': totalAmount,
                'processingFee': 0,
                'taxes': JSON.stringify([]),
                'totalAmount': totalAmount,
                'transactionDatetime': this.DateTimeUtil.getCurrentDateTime(),
                'paymentMethod': commonConstants.PAYMENT_METHOD.SELF,
                'paymentStatus': commonConstants.PAYMENT_STATUS.SUCCESS,
                'transationKey': '',
                'serviceFee': 0,
                'taxOnServiceFee': 0,
                'gatewayProcessingFee': 0
            }

            // set user data
            const userObj = {
                user_id: defaultCustomer.id,
                email: requestData.email
            }

            // prepare ticket array to insert tickets in users tickets
            const getTicketsArray = await this.prepareTicketsArrayToInsertInDB(ticketsArray, userObj);

            // insert data in users-transactions and update pending tickets confirm and get transaction id 
            const transactionId = await this.customerBookingModel.insertTransactionAnduserTicketsAndUpdateBookings(userTransactionObj, getTicketsArray, bookingId, getBookedTicketsList);
            if (!transactionId) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PENDING_BOOKING_UPDATE_FAILED');
            }

            // change date formates example: Mon,01 Jan
            eventDetails.start_date = this.DateTimeUtil.changeFormat(requestData.startDate, 'dddd, MMM DD, YYYY');
            eventDetails.end_date = this.DateTimeUtil.changeFormat(requestData.endDate, 'dddd, MMM DD, YYYY');

            // change time formates example: 01:00 PM
            eventDetails.start_at = this.DateTimeUtil.changeTimeFormat(requestData.startAt, 'hh:mm A');
            eventDetails.end_at = this.DateTimeUtil.changeTimeFormat(requestData.endAt, 'hh:mm A');

            // fetch users tickets 
            const getUsersTickets = await this.customerBookingModel.fetchCustomerTickets(bookingId);

            let prepareTicketArrForPDF = [];
            for (const ticket of getUsersTickets) {
                let qrData = {
                    ticketId: ticket.ticketId,
                    eventId: eventId,
                    organizationId: eventDetails.organization_id
                }
                const payloadStr = await this.commonHelpers.getTicketQrData(qrData);

                // generate the QR code image 
                const imageData = await this.commonHelpers.generateQR(payloadStr);

                // prepare ticket array for PDF
                prepareTicketArrForPDF.push({
                    'ticketType': ticket.ticketType,
                    'bufferQr': imageData.toString("base64"),
                    'eventName': eventDetails.event_name,
                    'startDate': eventDetails.start_date,
                    'endDate': eventDetails.end_date,
                    'startAt': eventDetails.start_at,
                    'endAt': eventDetails.end_at,
                    'venue': eventDetails.address,
                    'appName': process.env.APP_NAME,
                    'pdfLogoPath': process.env.SENDING_PDF_LOGO_PATH
                });
            }

            // In the case of test case email send process skiped
            if (!requestData.skipSendEmail) {
                // prepare object data for PDF
                const dynamicData = {
                    app_name: process.env.APP_NAME,
                    tickets: prepareTicketArrForPDF,
                }

                // Fetch html content page path
                const templatePath = path.resolve(commonConstants.EMAIL_TEMPLATE_URL, `sellTicketPDF.handlebars`);
                const templateBuffer = await fs.promises.readFile(templatePath);
                const templateStr = templateBuffer.toString('utf8');

                const handlebarsTemplate = Handlebars.compile(templateStr, { noEscape: true });
                const htmlContent = handlebarsTemplate(dynamicData);

                // calling helper function to convert HTML contant into PDF
                const pdfBuffer = await this.commonHelpers.generatePDF(htmlContent);

                // send tickets on mail
                const mailOptions = {
                    subject: `${process.env.APP_NAME} - Tickets`,
                    to: [{ address: requestData.email }],
                    template: 'sellTickets',
                    context: {
                        eventDetails: eventDetails,
                        email_logo_path: process.env.SENDING_EMAIL_LOGO_PATH,
                        app_name: process.env.APP_NAME,
                        css_file_path: folderConstants.CSS_FILE_PATH
                    },
                    attachments: [
                        {
                            name: "passHubTicket.pdf",
                            contentType: "image/pdf",
                            contentInBase64: pdfBuffer.toString("base64"),
                        }
                    ],
                };



                // sending tickets on email
                const emailReturn = await this.Email.sendEmail(mailOptions);

                if (!emailReturn.status) {
                    // set failed response 
                    return this.commonHelpers.prepareResponse(StatusCodes.EXPECTATION_FAILED, 'EMAIL_SEND_FAIL');
                }
            }

            // success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in sellTickets:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    // verify transactuion using transaction reference
    async verifyTransaction(requestParams) {
        try {
            const transactionReferenceId = requestParams.trx_ref;

            // verify transaction
            const verifyResult = await this.paymentService.verifyPayment(transactionReferenceId);
            if (verifyResult.status_code === StatusCodes.BAD_REQUEST) {
                return verifyResult;
            }

            // decrypt ID's
            const userId = await this.commonHelpers.decrypt(verifyResult.data.meta.user_id);
            const paymentMethod = verifyResult.data.meta.payment_method;

            // get payment breakdown
            const paymentQuery = {
                'userId': userId,
                'eventId': verifyResult.data.meta.event_id,
                'bookingId': verifyResult.data.meta.booking_id,
                'userLanguage': verifyResult.data.meta.language,
            }

            // get payment breakdown of pending tickets
            const paymentBreakdown = await this.paymentService.getPaymentBreakdown(paymentQuery, paymentMethod);
            if (paymentBreakdown.status_code === StatusCodes.BAD_REQUEST) {
                return paymentBreakdown;
            }

            // checking valid amount
            if (verifyResult.data.amount !== paymentBreakdown.total) {
                this.logger.error(`verification failed due to invalid amount. initialized amount-${verifyResult.data.amount} : calculated amount-${paymentBreakdown.total}`);
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "INVALID_TOTAL_AMOUNT");
            }

            let bookingIdDecrypt = await this.commonHelpers.customDecrypt(verifyResult.data.meta.booking_id);
            if (!bookingIdDecrypt.status) {
                this.logger.error(`verification failed due to invalid booking id. ${verifyResult.data.meta}`);
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_BOOKING_ID');
            }

            // prepare booking data object
            const bookingData = {
                userId: userId,
                paymentMethod: paymentMethod,
                transationKey: transactionReferenceId,
                bookingId: bookingIdDecrypt.decrypted
            }

            // confirm pending tickets
            const result = await this.confirmBooking(bookingData, paymentBreakdown);

            if (!result) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_BOOKING_FAILED')
            }

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            this.logger.error('Error in verifyTransaction:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    // this function call after verify payment  
    async confirmBooking(bookingData, paymentBreakdown) {
        try {
            const { userId, paymentMethod, transationKey, bookingId } = bookingData;
            const taxes = paymentBreakdown.taxes ? paymentBreakdown.taxes : [];

            // prepare user transaction object
            const userTransactionObj = {
                'userId': userId,
                'transactionType': commonConstants.TRANSACTION_TYPE.TICKET_BOOKING,
                'amount': paymentBreakdown.subtotal,
                'processingFee': paymentBreakdown.processingFee,
                'taxes': JSON.stringify(taxes),
                'totalAmount': paymentBreakdown.total,
                'transactionDatetime': this.DateTimeUtil.getCurrentDateTime(),
                'paymentMethod': paymentMethod,
                'paymentStatus': commonConstants.PAYMENT_STATUS.SUCCESS,
                'transationKey': transationKey,
                'serviceFee': paymentBreakdown.processingFeeBreakdown.serviceFee,
                'taxOnServiceFee': paymentBreakdown.processingFeeBreakdown.taxOnServiceFee,
                'gatewayProcessingFee': paymentBreakdown.processingFeeBreakdown.gatewayProcessingFee
            }

            // get booked tickets by booking ID
            const getBookedTicketsList = await this.customerBookingModel.getBookedTickets(bookingId);

            // prepare ticket array to insert tickets in users tickets
            const getTicketsArray = await this.prepareTicketsArrayToInsertInDB(getBookedTicketsList, { user_id: userId });

            // insert data in users-transactions and update pending tickets confirm and get transaction id 
            const transactionId = await this.customerBookingModel.insertTransactionAnduserTicketsAndUpdateBookings(userTransactionObj, getTicketsArray, bookingId, getBookedTicketsList);
            if (!transactionId) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PENDING_BOOKING_UPDATE_FAILED');
            }

            return true;

        } catch (error) {
            this.logger.error('Error in confirm booking:', error);
            return false;
        }
    }


    // fetch payement breakdown
    async getPaymentBreakdownService(requestQuery, userData, reqHeaders) {
        try {
            const paymentQueryObj = {
                'userId': userData.user_id,
                'eventId': requestQuery.event_id,
                'bookingId': requestQuery.booking_id,
                'cardId': !requestQuery.card_id ? null : requestQuery.card_id,
                'userLanguage': reqHeaders[commonConstants.HEADER_KEY.LANGUAGE]
            },
                gatewayType = requestQuery.payment_method;

            // fetch payemnet breakdown
            const returnData = await this.paymentService.getPaymentBreakdown(paymentQueryObj, gatewayType);

            // return if get status code bad request
            if (returnData.status_code === StatusCodes.BAD_REQUEST) {
                return returnData
            }

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', returnData);

        } catch (error) {
            this.logger.error('Error in getPaymentBreakdownService:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


}

module.exports = customerBookingService;