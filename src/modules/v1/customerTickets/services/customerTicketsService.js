import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
const taxTemplate = require('./../../../../tax_templates/tax_templates.json');

const path = require('path');
import fs from 'fs';
import Handlebars from 'handlebars';

class customerTicketsService {

    constructor({ customerTicketsModel, logger, commonHelpers, Email, DateTimeUtil, CustomerBookingModel }) {
        this.customerTicketsModel = customerTicketsModel;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.Email = Email;
        this.DateTimeUtil = DateTimeUtil;
        this.customerBookingModel = CustomerBookingModel;
    }


    async getTaxes(tax, userLanguage) {
        let taxes = JSON.parse(tax) || [];
        taxes.forEach(item => {
            const taxInfo = taxTemplate[item.taxType];
            if (taxInfo) {
                item.taxTitle = taxInfo.title[userLanguage] || taxInfo.title['en'];
            }
        });
        return taxes;
    }


    /**
     * fetch customer tickets list
     * @param {*} requestData 
     * @param {*} userData 
     * @returns 
     */
    async getCustomerTicketList(requestData, userData, reqHeader) {
        let fetchTicketType = requestData.fetchTicketType;
        let pageNo = requestData.page_no; // get page number 

        if (pageNo <= 0 || pageNo === undefined) {
            pageNo = 1; // if page number is not coming then set default page number
        }

        let limit = 10, // set default limit 
            offset = (pageNo - 1) * limit;

        let transactionDate = !requestData.transactionDate ? null : requestData.transactionDate;

        try {
            // get ticket list
            let userLanguage = reqHeader[commonConstants.HEADER_KEY.LANGUAGE];
            const ticketListData = await this.customerTicketsModel.fetchCustomerBookingList(fetchTicketType, userData.user_id, transactionDate, offset, limit);

            const promises = ticketListData.map(async ticket => {

                let taxes = await this.getTaxes(ticket.taxes, userLanguage);

                // create object for payment breakdown
                let paymentBreakdown = {
                    currencyId: ticket.currencyId,
                    amount: ticket.amount,
                    processingFee: ticket.processingFee,
                    taxes: taxes,
                    total: ticket.totalAmount,
                };

                let ticketListObject = {

                    bookingId: ticket.bookingId,
                    eventName: ticket.eventName,
                    startDate: ticket.startDate,
                    endDate: ticket.endDate,
                    eventStartAt: ticket.eventStartAt,
                    eventEndAt: ticket.eventEndAt,
                    eventType: ticket.eventType,
                    totalQuantity: ticket.totalQuantity,
                    transactionType: ticket.transactionType,
                    transactionDateTime: ticket.transactionDateTime,
                    address: ticket.address,
                    latitude: ticket.latitude,
                    longitude: ticket.longitude,
                    paymentBreakdown: paymentBreakdown
                };

                return ticketListObject;
            });

            // Wait for all promises to resolve
            const ticketList = await Promise.all(promises);

            // encrypt booking ids
            this.commonHelpers.encryptObjectKey(ticketList, 'bookingId');


            const response = { ticketList }
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', response);


        } catch (error) {
            this.logger.error('Error in customerTicketsService:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }





    /**
    * getCustomerTicketDetails service method for get customer ticket detail 
     * @param {*} req 
     * @returns 
    */

    async getCustomerTicketDetails(requestData, reqHeader) {
        try {
            let userLanguage = reqHeader[commonConstants.HEADER_KEY.LANGUAGE];
            // Decrypt booking ID
            const bookingId = await this.commonHelpers.decrypt(requestData.bookingId);

            // Get ticket details
            const ticketDetail = await this.customerTicketsModel.fetchCustomerTicketDetails(bookingId);
            if (!ticketDetail) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_DETAIL_NOT_FOUND');
            }

            // Replace with encrypted booking ID
            ticketDetail.bookingId = requestData.bookingId;

            // Get ticket list
            const getTickets = await this.customerTicketsModel.fetchCustomerTicketList(bookingId);

            if (getTickets.length === 0) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_DETAIL_NOT_FOUND');
            }

            // Initialize an array for grouped tickets
            const grouppedTicketList = [];
            const ticketMap = new Map();

            // Process each ticket
            for (const ticket of getTickets) {
                let qrData = {
                    ticketId: ticket.ticketId,
                    eventId: ticketDetail.eventId,
                    organizationId: ticketDetail.organizationId,
                }
                const payloadStr = await this.commonHelpers.getTicketQrData(qrData);
                var encryptEventTicketTypeId = this.commonHelpers.encrypt(ticket.eventTicketTypeId),
                    encryptTicketId = this.commonHelpers.encrypt(ticket.ticketId)


                // Create a new ticket object
                const ticketObj = {
                    isShared: ticket.isShared,
                    sharedToEmail: ticket.sharedToEmail,
                    sharedAt: ticket.sharedAt,
                    isScanned: ticket.isScanned,
                    scannedAt: ticket.scannedAt,
                    qrSecretCode: payloadStr,
                    eventTicketTypeId: encryptEventTicketTypeId,
                    ticketId: encryptTicketId
                };

                // Check if the ticket group exists
                if (!ticketMap.has(encryptEventTicketTypeId)) {
                    const uniqueTicket = {
                        eventTicketTypeId: encryptEventTicketTypeId,
                        ticketType: ticket.ticketType,
                        totalPurchased: ticket.totalPurchased,
                        totalAvailable: ticket.totalAvailable,
                        totalShared: ticket.totalShared,
                        ticketDescription: ticket.ticketDescription,
                        priceOfTicket: ticket.priceOfTicket,
                        ticketList: [ticketObj]
                    };
                    // Add to map and list
                    ticketMap.set(encryptEventTicketTypeId, uniqueTicket);
                    grouppedTicketList.push(uniqueTicket);
                } else {
                    // Add to existing group
                    ticketMap.get(encryptEventTicketTypeId).ticketList.push(ticketObj);
                }
            }

            let taxes = await this.getTaxes(ticketDetail.taxes, userLanguage);
            // Prepare the final ticket details
            const ticketDetails = {
                bookingId: ticketDetail.bookingId,
                eventName: ticketDetail.eventName,
                address: ticketDetail.address,
                latitude: ticketDetail.latitude,
                longitude: ticketDetail.longitude,
                startDate: ticketDetail.startDate,
                endDate: ticketDetail.endDate,
                eventStartAt: ticketDetail.eventStartAt,
                eventEndAt: ticketDetail.eventEndAt,
                grouppedTicketList: grouppedTicketList,
                paymentBreakdown: {
                    currencyId: ticketDetail.currencyId,
                    subTotal: ticketDetail.subTotal,
                    processingFee: ticketDetail.processingFee,
                    taxes: taxes,
                    total: ticketDetail.total
                }
            };

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', ticketDetails);
        } catch (error) {
            this.logger.error('Error in getCustomerTicketDetails:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
    * shareTicket service method for share ticket 
     * @param {*} body 
     * bookingId
     * ticketTypeId,
     * email
     * @returns 
    */

    async shareTicket(requestData, userData) {

        try {
            const currentTime = this.DateTimeUtil.getCurrentDateTime();

            // checking is set required key in env
            if (!process.env.SENDING_EMAIL_LOGO_PATH) {
                throw new Error('SENDING_EMAIL_LOGO_PATH is not defined in the env file');
            }

            // decrypt booking id and ticket type id
            const bookingId = await this.commonHelpers.decrypt(requestData.bookingId);

            var ticketId = requestData.ticketIds.split(',');

            var ticketIds = [];
            ticketId.forEach(value => {
                ticketIds.push(this.commonHelpers.decrypt(value));
            });

            const tickets = ticketIds.toString();

            const fetchAvailableTickets = await this.customerTicketsModel.fetchAvailableSpecificTickets(tickets);

            if (fetchAvailableTickets.length != ticketIds.length) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_NOT_AVAILABLE');
            }

            // checking is event id exist
            const eventDetails = await this.customerBookingModel.fetchEventDetails(fetchAvailableTickets[0].eventId);

            if (!eventDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_NOT_FOUND');
            }

            // change date formates example: Mon,01 Jan
            eventDetails.start_date = this.DateTimeUtil.changeFormat(requestData.startDate, 'dddd, MMM DD, YYYY');
            eventDetails.end_date = this.DateTimeUtil.changeFormat(requestData.endDate, 'dddd, MMM DD, YYYY');

            // change time formates example: 01:00 PM
            const startAt = this.DateTimeUtil.changeTimeFormat(requestData.startAt, 'hh:mm A');
            const endAt = this.DateTimeUtil.changeTimeFormat(requestData.endAt, 'hh:mm A');

            eventDetails.start_at = startAt;
            eventDetails.end_at = endAt;

            let prepareTicketArrForPDF = [];

            for (let i = 0; i < fetchAvailableTickets.length; i++) {
                const value = fetchAvailableTickets[i];

                let qrData = {
                    ticketId: value.ticketId,
                    eventId: value.eventId,
                    organizationId: eventDetails.organization_id
                }
                const payloadStr = await this.commonHelpers.getTicketQrData(qrData);

                // generate the QR code image 
                const imageData = await this.commonHelpers.generateQR(payloadStr);

                // prepare ticket array for PDF
                prepareTicketArrForPDF.push({
                    'ticketType': value.ticketType,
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

                // fetch user name 
                const userDetails = await this.customerTicketsModel.getUserDetails(userData.user_id);

                // send tickets on mail
                const mailOptions = {
                    subject: `${process.env.APP_NAME} - Shared Ticket`,
                    to: [{ address: requestData.email }],
                    template: 'shareTicket',
                    context: {
                        userDetails: userDetails,
                        admin_base_url: process.env.SENDING_EMAIL_LOGO_PATH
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

            let updateData = {
                sharedToEmail: requestData.email,
                sharedAt: currentTime,
                wherebookingId: bookingId,
                whereticketId: tickets,
            }

            let result = await this.customerTicketsModel.updateSharedTicketDetail(updateData);

            if (!result) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SHARED_TICKET_UPDATE_FAILED');
            }

            // check ticket availability
            const getTicketAval = await this.customerTicketsModel.checkTicketAvailability(bookingId, fetchAvailableTickets[0].eventTicketTypeId);

            const response = {
                totalAvailable: getTicketAval.totalAvailable,
                totalShared: getTicketAval.totalShared
            }
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', response);

        } catch (error) {
            this.logger.error('Error in customerTicketsService:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }



}

module.exports = customerTicketsService;
