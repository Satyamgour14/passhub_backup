import path from "path";
import { LocalStorage } from "node-localstorage";
import responseCodeConstant from '~/constants/responseCodeConstant';

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    badRequestResponse = JSON.parse(localStorage.getItem('responseObjects')).badRequestResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// import the dependency
const container = require('~/dependency'),
    scannerService = container.resolve("scannerService"),
    scannerModel = container.resolve("scannerModel"),
    commonHelpers = container.resolve("commonHelpers"),
    DateTimeUtil = container.resolve("DateTimeUtil");

// Mock dependencies
jest.mock('../../../../../modules/v1/scanner/models/ScannerModel');
jest.mock('../../../../../helpers/commonHelpers');


// -------------------Scann tickets-------------------
describe('unit testing for scannerService/scanQRCode', () => {
    let request = {
        user: { user_id: 2, organization_id: 1 },
        body: { secret_code: "" }
    }

    it('handle response if user unauthorized', async () => {
        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.UNAUTHORIZED_ACCESS;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        // prepare request
        const request = { user: { user_id: 1 }, body: { secret_code: "" } }
        const result = await scannerService.scanQRCode(request);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.UNAUTHORIZED_ACCESS);
    });

    it('handle response if provided invalid secret code', async () => {
        await commonHelpers.isValidJson.mockResolvedValue(false)
        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.INVALID_QR_CODE;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await scannerService.scanQRCode(request);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.INVALID_QR_CODE);
    });

    it('handle response if ticketId not exist in secret code', async () => {
        await commonHelpers.isValidJson.mockResolvedValue(true)
        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.INVALID_QR_CODE;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        // prepare request
        const reqSend = {...request}
        reqSend.body.secret_code = JSON.stringify({
            "eventId": "lejRej",
            "organizationId": "vbmOeY"
        });
        const result = await scannerService.scanQRCode(reqSend);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.INVALID_QR_CODE);
    });

    it('handle response if provided ticketId not decrypted', async () => {
        await commonHelpers.isValidJson.mockResolvedValue(true)
        await commonHelpers.customDecrypt.mockResolvedValue({status:false});
        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.INVALID_QR_CODE;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        
        // prepare request
        request.body.secret_code = JSON.stringify({
            "ticketId": "bd09545b2e431c106b3c3fda549393c8c462fae30d56512d46d01192d86443cb",
            "eventId": "lejRej",
            "organizationId": "vbmOeY"
        });
        const result = await scannerService.scanQRCode(request);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.INVALID_QR_CODE);
    });

    it('handle response if scanner and tickets organizationId not match', async () => {
        await commonHelpers.isValidJson.mockResolvedValue(true)
        await commonHelpers.customDecrypt.mockResolvedValue({status:true, decrypted: 1});
        await commonHelpers.decrypt.mockResolvedValue(2);

        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.INVALID_QR_CODE;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);

        const result = await scannerService.scanQRCode(request);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.INVALID_QR_CODE);
    });

    it('handle response if QR details is invalid and invalid ticket uniqueId', async () => {
        await commonHelpers.isValidJson.mockResolvedValue(true)
        await commonHelpers.customDecrypt.mockResolvedValue({status:true, decrypted: 1});
        await commonHelpers.decrypt.mockResolvedValue(1);
        await scannerModel.validateTicketQrData.mockResolvedValue(false);

        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.INVALID_TICKET_UNIQUE_ID;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        
        const result = await scannerService.scanQRCode(request);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.INVALID_TICKET_UNIQUE_ID);
    });

    it('handle response if QR code already scanned ', async () => {
        await commonHelpers.isValidJson.mockResolvedValue(true)
        await commonHelpers.customDecrypt.mockResolvedValue({status:true, decrypted: 1});
        await commonHelpers.decrypt.mockResolvedValue(1);
        const isValidTicket = await scannerModel.validateTicketQrData.mockResolvedValue({
            "is_scanned": 1,
            "scanned_by": 2,
            "scanner_profile_picture": null,
            "scanned_at": DateTimeUtil.getCurrentDateTime()
        });

        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.QR_CODE_ALREADY_SCANNED;
        badRequestResponseObj.response = await isValidTicket();
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        
        const result = await scannerService.scanQRCode(request);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.QR_CODE_ALREADY_SCANNED);
    });

    it('handle response if QR scanning falied ', async () => {
        await commonHelpers.isValidJson.mockResolvedValue(true)
        await commonHelpers.customDecrypt.mockResolvedValue({status:true, decrypted: 1});
        await commonHelpers.decrypt.mockResolvedValue(1);
        await scannerModel.validateTicketQrData.mockResolvedValue({
            "is_scanned": 0,
        });
        await scannerModel.setQRCodeScanned.mockResolvedValue(false);

        let badRequestResponseObj = { ...badRequestResponse };
        badRequestResponseObj.code = responseCodeConstant.TICKET_SCAN_FAILED;
        await commonHelpers.prepareResponse.mockResolvedValue(badRequestResponseObj);
        
        const result = await scannerService.scanQRCode(request);
        expect(result.status_code).toBe(400);
        expect(result.code).toBe(responseCodeConstant.TICKET_SCAN_FAILED);
    });

    it('handle response if QR scanned successfully ', async () => {
        await commonHelpers.isValidJson.mockResolvedValue(true)
        await commonHelpers.customDecrypt.mockResolvedValue({status:true, decrypted: 1});
        await commonHelpers.decrypt.mockResolvedValue(1);
        await scannerModel.validateTicketQrData.mockResolvedValue({
            "is_scanned": 0,
        });
        await scannerModel.setQRCodeScanned.mockResolvedValue(true);
        await commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        
        const result = await scannerService.scanQRCode(request);
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(responseCodeConstant.SUCCESS);
    });

    it('handle internal error respone', async () => {
        await commonHelpers.isValidJson.mockResolvedValue(true)
        await commonHelpers.customDecrypt.mockResolvedValue({status:true, decrypted: 1});
        await commonHelpers.decrypt.mockResolvedValue(1);
        await scannerModel.validateTicketQrData.mockRejectedValue(new Error('Internal Server Error'));
        await commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await scannerService.scanQRCode(request);
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(responseCodeConstant.INTERNAL_ERROR);
    });
});