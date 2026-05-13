class adminContentController {

    constructor({ adminContentService, responseHandler }) {
        this.adminContentService = adminContentService;
        this.responseHandler = responseHandler
    }

    // Create function for fetch static page for admin.
    async getAdminStaticPageContentData(req, res) {
        const returnData = await this.adminContentService.getAdminStaticPageContentData(req.params);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Create function for update content page.
    async updateStaticPageContentData(req, res) {
        const returnData = await this.adminContentService.updateStaticPageContentData(req.user, req.body);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Create function for static content page for API.
    async getStaticPageContentData(req, res) {
        const returnData = await this.adminContentService.getStaticPageContentData(req.params);
        let data = {
            'title': returnData.title,
            'fetchData': returnData.content,
            "base_url" : process.env.ASSETS_URL_BASE
        };

        res.render('static_content.ejs', data);
    }

}
module.exports = adminContentController;