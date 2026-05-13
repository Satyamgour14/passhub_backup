import { StatusCodes } from "http-status-codes";
import commonConstants from "~/constants/commonConstants"
import folderConstants from "~/constants/folderConstants"


/**
 * creating ScannerModel object for access the database 
 */
class scannerService {

    constructor({ scannerModel, logger, commonHelpers, DateTimeUtil }) {
        this.scannerModel = scannerModel;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.DateTimeUtil = DateTimeUtil;
    }

    /**
     * Create scan QR code services.
     * @param {*} req 
     * @returns 
     */
    async scanQRCode(req) {

        try {
            // Check invalid authorized user.
            if (!req.user.organization_id) {
                // send unauthorized access response.
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'UNAUTHORIZED_ACCESS');
            }

            // validate JSON
            const isValidJson = await this.commonHelpers.isValidJson(req.body.secret_code);
            if (!isValidJson) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_QR_CODE');
            }

            const ticketData = JSON.parse(req.body.secret_code);

            if (!ticketData.hasOwnProperty(commonConstants.TICKET.QR_OBJECT_KEY_NAME)) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_QR_CODE');
            }

            // Decode secret code.
            const decryptedTicketIdObj = await this.commonHelpers.customDecrypt(ticketData.ticketId);

            if (!decryptedTicketIdObj.status) {
                // send invalid QR code response
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_QR_CODE');
            }

            const ticketId = decryptedTicketIdObj.decrypted;
            const eventId = await this.commonHelpers.decrypt(ticketData.eventId); 
            const organizationId = await this.commonHelpers.decrypt(ticketData.organizationId); 

            if(req.user.organization_id != organizationId){
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_QR_CODE');
            }

            const qrData = {
                ticketId,
                eventId,
                organizationId,
            }

            //try to fetch ticket data using qr scanned data to validate
            const isValidTicket = await this.scannerModel.validateTicketQrData(qrData);

            if (!isValidTicket) {
                // send invalid QR code uniqueId response
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TICKET_UNIQUE_ID');
            }

            if (isValidTicket.is_scanned) {
                const response = {
                    'scanned_by': isValidTicket.scanned_by,
                    'scanner_profile_picture': isValidTicket.scanner_profile_picture 
                        ? isValidTicket.scanner_profile_picture
                        : folderConstants.DEFAULT.USERS_DEFAULT_IMAGE,
                    'scanned_at': isValidTicket.scanned_at
                }
                // return response with success http status code when ticket alredy scanned
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'QR_CODE_ALREADY_SCANNED', response);
            }

            const scannedData = {
                'ticket_id': ticketId,
                'scanned_by': req.user.user_id,
                'scanned_at': this.DateTimeUtil.getCurrentDateTime()
            }

            // Update scanned QR code.
            const result = await this.scannerModel.setQRCodeScanned(scannedData);

            if (!result) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_SCAN_FAILED');
            }

            // send success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in scanQRCode:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }
}

module.exports = scannerService;