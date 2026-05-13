import { StatusCodes } from "http-status-codes";
import commonConstants from "~/constants/commonConstants";

class adminUserService {

    constructor({ adminUserModel, adminAuthModel, logger, commonHelpers, Email }) {
        this.adminUserModel = adminUserModel;
        this.adminAuthModel = adminAuthModel;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.Email = Email;
    }


    /**
     * Create service to add sub admin user.
     * @param {*} request 
     * @returns 
     */
    async addAdminUser(request) {
        try {
            const email = request.body.email;
            const emailExistCheck = await this.adminAuthModel.checkAdminEmailExist(email);
            if (emailExistCheck) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_EXIST');
            }

            const alreadySentMail = await this.adminUserModel.checkEmailExistInUserManagement(email);
            let randomId = alreadySentMail?.unique_record_id || await this.commonHelpers.generateUniqueID();
            let insertedId;

            const staffObj = {
                'name': request.body.name,
                'role': request.body.role,
                'email': email
            }

            if (!alreadySentMail) {
                staffObj.unique_record_id = randomId;
                staffObj.created_by = request.user.admin_id;
                // Inserted invited email.
                insertedId = await this.adminUserModel.insertInvitedAdminUser(staffObj);
            } else {
                // update staff role & name
                await this.adminUserModel.updateInvitedAdminUser(staffObj)
            }

            const paramData = JSON.stringify({unique_record_id: randomId, email});
            const customEncrypt = await this.commonHelpers.customEncrypt(paramData);

            // Skip send email process while using in test case.
            if (request.body.skip_email_send) { 
                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', customEncrypt);
            }

            const mailOptions = {
                subject: 'Staff Invitation - ' + process.env.APP_NAME,
                to: [{ address: email }],
                template: 'addSubAdmin',
                context: {
                    receiver: true,
                    name: request.body.name,
                    app_name: process.env.APP_NAME,
                    link: `${process.env.ADMIN_URL_BASE}user-registration/${customEncrypt}`,
                    admin_base_url: process.env.SENDING_EMAIL_LOGO_PATH,
                }
            };

            const emailReturn = await this.Email.sendEmail(mailOptions);
            if (emailReturn.status) {
                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
            } 

            if (!alreadySentMail) {
                // Deleted inserted invited email. 
                await this.adminUserModel.deleteInvitedAdminUser(insertedId);
            }
            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_SEND_FAIL');

        } catch (error) {
            this.logger.error('Error in addAdminUser:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Create service for user management list.
     * @param {*} req 
     * @returns 
     */
    async getAdminUsers(req) {
        try {
            var page_no = req.query.pageNo;

            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }
            let limit = commonConstants.EVENT.LIMIT,
                offset = (page_no - 1) * limit;

            // search data
            const search = req.query.search;

            // get role
            const role = req.query.role;

            //User management list.
            const userManagementList = await this.adminUserModel.getAdminUsers(search, role, limit, offset);

            userManagementList.forEach(value => {
                // Encrypted user management id
                value.id = this.commonHelpers.encrypt(value.id);
            });

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', {userManagementList});
        } catch (error) {
            this.logger.error('Error in getAdminUsers:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Create service for change user management role.
     * @param {*} req 
     * @returns 
     */
    async changeAdminUserRole(req) {
        try {
            const userManagementId = this.commonHelpers.decrypt(req.params.adminId);
            const role = req.body.role;

            const isValidAdmin = await this.adminUserModel.validateUserManagement(userManagementId);
            if (!isValidAdmin) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_ADMIN');
            }

            var activityType = "";
            if (role == 1) {
                activityType = commonConstants.ADMIN_ACTIVITY.CHANGE_ROLE.FUND_RELEASE_SUB_ADMIN
            } else {
                activityType = commonConstants.ADMIN_ACTIVITY.CHANGE_ROLE.FULL_ACCESS_SUB_ADMIN
            }

            // Update user management role.
            await this.adminUserModel.setUserManagementRole(userManagementId, role);

            if (isValidAdmin.sub_admin_id) {
                // logout admin
                await this.adminUserModel.adminLogout(isValidAdmin.sub_admin_id);
            }

            const adminActivity = {
                "admin_user_id": req.user.admin_id,
                "object_type": commonConstants.ADMIN_ACTIVITY.OBJECT_TYPE.USER_MANAGEMENT,
                "object_id": userManagementId,
                "activity_type": activityType
            }

            // Insert admin activities.
            await this.adminUserModel.createAdminActivities(adminActivity);

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
        } catch (error) {
            this.logger.error('Error in changeAdminUserRole:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }
}

module.exports = adminUserService;