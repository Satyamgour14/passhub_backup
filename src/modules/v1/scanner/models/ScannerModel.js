import BaseModel from '~/models/BaseModel'

class ScannerModel extends BaseModel {

    constructor({ db }) {
        super();
        this.db = db;
    }


    /**
     * Create query for update scan qr code status.
     * @param {*} scannerData 
     * @returns 
     */
    async setQRCodeScanned(scannerData) {
        const result = await this.db.raw('Call set_qrcode_scanned(?,?,?)', [scannerData.ticket_id, scannerData.scanned_by, scannerData.scanned_at]);
        return result[0].affectedRows ? true : false;
    }
    

    /**
     * Create query to fetch ticket data using qr data
     * @param {*} scannerData 
     * @returns 
     */
    async validateTicketQrData(scannerData){
        const result = await this.db.raw('Call validate_ticket_qr(?,?,?)', [scannerData.ticketId, scannerData.eventId, scannerData.organizationId]);
        return result[0][0][0];
    }
}

module.exports = ScannerModel;