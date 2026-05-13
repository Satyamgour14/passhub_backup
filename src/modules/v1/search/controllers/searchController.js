class searchController {

    constructor({ searchService, responseHandler }) {
        this.searchService = searchService;
        this.responseHandler = responseHandler;
    }

    /**
     * Function for search organizers.
     * @param {*} req 
     * @param {*} res 
     */
    async searchOrganizer(req, res) {

        const returnData = await this.searchService.searchOrganizer(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /**
     * Function for search events.
     * @param {*} req 
     * @param {*} res 
     */
    async searchEvents(req, res) {

        const returnData = await this.searchService.searchEvents(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = searchController;