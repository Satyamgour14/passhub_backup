import { StatusCodes } from "http-status-codes";

class adminService {

    constructor({ adminModel, logger, commonHelpers, passwordHash }) {
        this.adminModel = adminModel;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.passwordHash = passwordHash;
    }

    /**
     * Dashboard data count
     * @returns 
     */
    async dashboard() {
        try {
            const dashboardMatrix = await this.adminModel.getDashboardMatrix();
            const responseData = {};
            dashboardMatrix.forEach((item) => {
                responseData[item.matrix_type] = item.value;
            });

            // return login success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);

        } catch (error) {
            this.logger.error('Error in dashboardService:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    async changePassword(requestBody, userData) {
        
        try {
            const userRecord = await this.adminModel.getPassword(userData.admin_id);

            const isMatch = await this.passwordHash.compareSync(requestBody.old_password, userRecord.password);
            if (!isMatch) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST,'OLD_PASSWORD_NOT_MATCH');
            }

            let hashedNewPassword = await this.passwordHash.cryptPassword(requestBody.new_password);

            await this.adminModel.setPassword(userData.admin_id, hashedNewPassword);
            return this.commonHelpers.prepareResponse(StatusCodes.OK,'SUCCESS')

        } catch (error) {
            this.logger.error('Error in change password', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }
}

module.exports = adminService;