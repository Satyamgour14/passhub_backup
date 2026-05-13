class scannerController {

    constructor({ scannerService, responseHandler }) {
        this.scannerService = scannerService;
        this.responseHandler = responseHandler;
    }

    /**
     * Create function for scan QR code.
     * @param {*} req 
     * @param {*} res 
     */
    async scanQRCode(req, res) {

        const returnData = await this.scannerService.scanQRCode(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = scannerController;
