import Path from "path";
import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
import folderConstants from "~/constants/folderConstants";

class staffService {

    // Constructor function for initializing dependencies
    constructor({ AzureBlobStorage, commonHelpers, DateTimeUtil, logger, staffModel, Email }) {
        this.AzureBlobStorage = AzureBlobStorage;
        this.commonHelpers = commonHelpers;
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.staffModel = staffModel;
        this.Email = Email;
        this.commonHelpers.setAzureBlobStorageConfig(this.AzureBlobStorage);
    }


    // add staff member and link with organization
    async createStaffMember(requestBody, userData, requestFiles) {
        try {

            const isEmailExist = await this.staffModel.checkEmailExistence(requestBody.email);
            if (isEmailExist && isEmailExist.foundCount) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_EXIST')
            }

            // validate and upload user image
            let userImagePath = null;
            if (requestFiles && requestFiles.user_image) {
                const userImage = requestFiles.user_image;

                if (userImage.size >= commonConstants.IMAGE.MAX_SIZE) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PICTURE_SIZE_LIMIT');
                }

                const extensionName = Path.extname(userImage.name).toLowerCase(),
                    allowedExtention = commonConstants.IMAGE.EXTENSIONS;

                if (!allowedExtention.includes(extensionName)) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EXTENTION_FILE');
                }
                const uploadResult = await this.AzureBlobStorage.uploadFile(userImage, folderConstants.ORGANIZER.PROFILE);
                userImagePath = uploadResult.name;
            }

            const uniqueId = await this.commonHelpers.generateUniqueID();

            // create staff member
            const saveStaffDataObj = {
                "organization_id": userData.organization_id,
                "unique_record_id": uniqueId,
                "name": requestBody.name,
                "email": requestBody.email,
                "role": requestBody.user_role,
                "image_relative_path": userImagePath,
                "member_user_id": null,
                "created_by": userData.user_id,
                "created_at": this.DateTimeUtil.getCurrentDateTime()
            }
            const staffMemberId = await this.staffModel.insertStaffMember(saveStaffDataObj);

            // create encrypted param for deep link
            const paramData = `{"unique_record_id": "${uniqueId}", "email": "${requestBody.email}", "role": "${requestBody.user_role}"}`

            const customEncrypt = await this.commonHelpers.customEncrypt(paramData);

            const staffSignupLink = `${process.env.STAFF_SIGNUP_URL}?secret_code=${customEncrypt}&profile_image=${userImagePath}`;

            // avoid to send invitation mail for test cases return success message
            if (requestBody.skip_email_send) {
                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', {'secret_code': customEncrypt})
            }

            // send invitaion link on mail
            const mailOptions = {
                subject: 'Staff Member - ' + process.env.APP_NAME,
                to: [{ address: requestBody.email }],
                template: 'addStaffMember',
                context: {
                    receiver: true,
                    name: requestBody.name,
                    app_name: process.env.APP_NAME,
                    link: staffSignupLink,
                    admin_base_url: process.env.SENDING_EMAIL_LOGO_PATH,
                }
            };

            const emailReturn = await this.Email.sendEmail(mailOptions);

            if (emailReturn.status === true) {
                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
            } else {
                // Deleted inserted invited email. 
                await this.staffModel.removeStaffMember(staffMemberId);

                // delete uploaded image
                if (userImagePath) {
                    await this.AzureBlobStorage.deleteFile(userImagePath, folderConstants.ORGANIZER.PROFILE);
                }

                //return invitation send failed response
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_SEND_FAIL');
            }

        } catch (error) {
            this.logger.error('Error in createStaffMember:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    // get staff member list by organizer
    async getStaffList(requestQuery, userData) {
        try {

            let pageNo = requestQuery.page_no;
            if (pageNo <= 0 || pageNo === undefined) {
                pageNo = 1;
            }

            // prepare list filter
            let limit = 10,
                offset = limit * (pageNo - 1),
                organizationId = userData.organization_id,
                organizerId = userData.user_id,
                search = !requestQuery.search ? '' : requestQuery.search;


            // get staff list
            const staffList = await this.staffModel.fetchStaffList(organizationId, organizerId, search, limit, offset);

            const defaultUserImgPath = `${folderConstants.DEFAULT.USERS_DEFAULT_IMAGE}`;

            staffList.forEach(element => {
                element.staff_id = this.commonHelpers.encrypt(element.staff_id);
                element.user_id = !element.user_id ? null : this.commonHelpers.encrypt(element.user_id);
                element.user_image = !element.user_image ? defaultUserImgPath : element.user_image;
            });

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', {staffList});

        } catch (error) {
            this.logger.error('Error in getStaffList:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    // delete staff member
    async removeStaffMember(requestParam) {
        try {
            const staffId = this.commonHelpers.decrypt(requestParam.staff_id);

            const staffDetails = await this.staffModel.fetchStaffMemberDetails(staffId);
            if (!staffDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'STAFF_NOT_EXIST');
            }

            const deleteResult = await this.staffModel.removeStaffMember(staffId)
            if (!deleteResult) {
                return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
            }

            if (staffDetails.image_relative_path) {
                await this.AzureBlobStorage.deleteFile(staffDetails.image_relative_path, folderConstants.ORGANIZER.PROFILE);
            }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in removeStaffMember:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    // change staff role
    async updateStaffRole(requestBody, requestParam, userData) {
        try {
            const staffId = await this.commonHelpers.decrypt(requestParam.staff_id);

            const staffDetails = await this.staffModel.fetchStaffMemberDetails(staffId);
            if (!staffDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'STAFF_NOT_EXIST');
            }

            if (staffDetails.organization_id !== userData.organization_id) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'YOU_ARE_NOT_AUTHORIZED_TO_CHANGE_USER_ROLE');
            }

            if (!staffDetails.member_user_id) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'STAFF_SIGNUP_REQUIRED_FOR_ROLE_CHANGE');
            }

            // set userType
            const userType = requestBody.user_role == commonConstants.STAFF_ROLE.SCANNER
                ? commonConstants.USER_TYPE.SCANNER
                : commonConstants.USER_TYPE.ORGANIZER;


            // change staff role
            let updateObj = {
                'staffRole': requestBody.user_role,
                'staffId': staffId,
                'userType': userType
            }

            // fetch session before delete it.
            const staffSessions = await this.staffModel.fetchStaffMemberSessions(staffId);

            const result = await this.staffModel.updateStaffMemberRole(updateObj);
            if (!result) {
                return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
            }

            // delete user session from cache
            await this.commonHelpers.deleteUserSessionFromCache(staffSessions);

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in updateStaffRole:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


}

module.exports = staffService;