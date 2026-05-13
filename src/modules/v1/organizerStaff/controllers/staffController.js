class StaffController {
    // Constructor function for initializing dependencies
    constructor({ responseHandler, staffService }) {
        this.responseHandler = responseHandler;
        this.staffService = staffService;
    }

    // Add a new staff member
    async createStaffMember(req, res) {
        const returnData = await this.staffService.createStaffMember(req.body, req.user, req.files);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // Get a list of staff members
    async getStaffList(req, res) {
        const returnData = await this.staffService.getStaffList(req.query, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // Delete a specific staff member
    async removeStaffMember(req, res) {
        const returnData = await this.staffService.removeStaffMember(req.params);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // Update the role of a specific staff member
    async updateStaffRole(req, res) {
        const returnData = await this.staffService.updateStaffRole(req.body, req.params, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


}
module.exports = StaffController;