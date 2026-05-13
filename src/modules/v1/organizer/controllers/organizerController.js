class organizerController {

    constructor({ organizerService, responseHandler }) {
        this.organizerService = organizerService;
        this.responseHandler = responseHandler;
    }

    /**
     * Function for organizer details.
     * @param {*} req 
     * @param {*} res 
     */
    async organizerDetails(req, res) {

        const returnData = await this.organizerService.organizerDetails(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = organizerController;