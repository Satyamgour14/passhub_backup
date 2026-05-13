class customerController {

    constructor({ customerService, responseHandler }) {
        this.customerService = customerService;
        this.responseHandler = responseHandler;
    }
    /**
     * Change favourite status function.
     * @param {*} req 
     * @param {*} res 
     */
    async changeFavouriteStatus(req, res) {

        const returnData = await this.customerService.changeFavouriteStatus(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Events/Organizers favourite functions.
     * @param {*} req 
     * @param {*} res 
     */
    async eventsOrganizersFavouriteList(req, res) {

        const returnData = await this.customerService.eventsOrganizersFavouriteList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = customerController;
