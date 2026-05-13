import { StatusCodes } from "http-status-codes";
import commonConstants from "~/constants/commonConstants";
import folderConstants from "~/constants/folderConstants";

class adminOrganizerService {

    constructor({ adminOrganizerModel, logger, commonHelpers, DateTimeUtil }) {
        this.adminOrganizerModel = adminOrganizerModel;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.DateTimeUtil = DateTimeUtil;
    }

    async getSorting(column = '', order = 'asc') {
        let orderByColumn;
        switch (column) {
            case 'name':
                orderByColumn = 'name';
                break;
            case 'email':
                orderByColumn = 'email';
                break;
            case 'organizationName':
                orderByColumn = 'organizationName';
                break;
            default:
                orderByColumn = 'users.id';
        }
    
        // Normalize order value to 'ASC' or 'DESC'
        const sortOrder = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

        return { orderByColumn, sortOrder };
    }


    /**
     * Create service for organizer list record.
     * @param {*} req 
     * @returns 
     */
    async getOrganizers(requestQuery) {
        try {
            var page_no = requestQuery.pageNo;

            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }
            let limit = commonConstants.EVENT.LIMIT,
                offset = (page_no - 1) * limit;

            // search data
            const search = requestQuery.search || "";

            const { orderByColumn, sortOrder } =  await this.getSorting(requestQuery.orderBy, requestQuery.order);

            //Organizer list record.
            const organizerList = await this.adminOrganizerModel.getOrganizers(search, limit, offset, orderByColumn, sortOrder);

            organizerList.forEach(value => {
                // Encrypted organizer id
                value.id = this.commonHelpers.encrypt(value.id);
                value.image = value.image ? value.image : folderConstants.DEFAULT.USERS_DEFAULT_IMAGE
            })

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { organizerList });

        } catch (error) {
            this.logger.error('Error in getOrganizers:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * Create service for organizer details.
     * @param {*} req 
     * @returns 
     */
    async organizerDetails(req) {
        try {

            const organizerId = await this.commonHelpers.decrypt(req.params.organizerId);

            const organizerDetails = await this.adminOrganizerModel.getOrganizerDetails(organizerId);

            if (!organizerDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_ORGANIZER_ID');
            }

            // encrypt organizer id
            organizerDetails.id = await this.commonHelpers.encrypt(organizerDetails.id);
            organizerDetails.image = organizerDetails.image ? organizerDetails.image : folderConstants.DEFAULT.USERS_DEFAULT_IMAGE

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', organizerDetails)

        } catch (error) {
            this.logger.error('Error in organizerDetails:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Create service for admin organizer favourite list.
     * @param {*} req 
     * @returns 
     */
    async getUsersFavoritingOrganization(req) {
        try {
            // Decrypt organizerId.
            const organizerId = await this.commonHelpers.decrypt(req.params.organizerId);
            const organizerDetails = await this.adminOrganizerModel.getOrganizerDetails(organizerId);
            if (!organizerDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_ORGANIZER_ID');
            }

            var page_no = req.query.pageNo;

            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }
            let limit = commonConstants.EVENT.LIMIT,
                offset = (page_no - 1) * limit;

            //Organizer favourite list record.
            const favouriteList = await this.adminOrganizerModel.getUsersFavoritingOrganization(organizerId, limit, offset);

            favouriteList.forEach(value => {
                // Encrypted organizer id
                value.id = this.commonHelpers.encrypt(value.id);
                value.image = value.image ? value.image : folderConstants.DEFAULT.USERS_DEFAULT_IMAGE
            });

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { favouriteList });

        } catch (error) {
            this.logger.error('Error in getUsersFavoritingOrganization:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Create service for admin organizer transaction list.
     * @param {*} req 
     * @returns 
     */
    async getOrganizerTransactions(req) {

        try {
            // Decrypt organizerId.
            const organizerId = await this.commonHelpers.decrypt(req.params.organizerId);

            const organizerDetails = await this.adminOrganizerModel.getOrganizerDetails(organizerId);

            if (!organizerDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_ORGANIZER_ID');
            }

            var page_no = req.query.pageNo;

            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }
            let limit = commonConstants.EVENT.LIMIT,
                offset = (page_no - 1) * limit;

            //Organizer transaction list record.
            const transactionList = await this.adminOrganizerModel.getOrganizerTransactions(organizerId, limit, offset);

            transactionList.forEach(value => {
                // Encrypted transaction id
                value.id = this.commonHelpers.encrypt(value.id);
            });

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { transactionList });

        } catch (error) {
            this.logger.error('Error in getOrganizerTransactions:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Create service for admin organizer staff list.
     * @param {*} req 
     * @returns 
     */
    async getOrganizationsStaff(req) {

        try {
            // Decrypt organizerId.
            const organizerId = await this.commonHelpers.decrypt(req.params.organizerId);

            const organizerDetails = await this.adminOrganizerModel.getOrganizerDetails(organizerId);

            if (!organizerDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_ORGANIZER_ID');
            }

            var page_no = req.query.pageNo;

            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }
            let limit = commonConstants.EVENT.LIMIT,
                offset = (page_no - 1) * limit;

            //Organizer staff list record.
            const staffList = await this.adminOrganizerModel.getOrganizationsStaff(organizerId, limit, offset);

            staffList.forEach(value => {
                // Encrypted staff id
                value.id = this.commonHelpers.encrypt(value.id);
                value.image = value.image ? value.image : folderConstants.DEFAULT.USERS_DEFAULT_IMAGE
            });

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { staffList });

        } catch (error) {
            this.logger.error('Error in getOrganizerStaff:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Create service for change active/inactive status.
     * @param {*} req 
     * @returns 
     */
    async changeOrganizerStatus(req) {
        try {
            const currentTime = this.DateTimeUtil.getCurrentDateTime();
            const currentDate = this.DateTimeUtil.getCurrentDate();

            // Decrypt organizerId.
            const organizerId = await this.commonHelpers.decrypt(req.params.organizerId);

            // Check for validate organizerId.
            const isValidOrganizer = await this.adminOrganizerModel.getOrganizerCurrentStatus(organizerId);

            if (!isValidOrganizer) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_ORGANIZER_ID');
            }

            // Check any active events on this organizer. 
            const isRunningEvents = await this.adminOrganizerModel.validateIsEventsRunning(isValidOrganizer.organization_id, currentDate);

            if (isRunningEvents.length > 0) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ORGANIZER_ACTIVE_EVENTS');
            }

            const checkPendingFundRelease = await this.adminOrganizerModel.checkPendingFundRelease(isValidOrganizer.organization_id);

            if (checkPendingFundRelease.length > 0) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ORGANIZER_EVENT_FUND_NOT_RELEASED');
            }

            var newStatus = "";
            var activityType = "";
            if (isValidOrganizer.status == 1) {
                newStatus = commonConstants.ADMIN_ACTIVITY.ACTION_TYPE.INACTIVE
                activityType = commonConstants.ADMIN_ACTIVITY.ACTION_TYPE.INACTIVE_ORGANIZER
            } else {
                newStatus = commonConstants.ADMIN_ACTIVITY.ACTION_TYPE.ACTIVE;
                activityType = commonConstants.ADMIN_ACTIVITY.ACTION_TYPE.ACTIVE_ORGANIZER;
            }

            // Update organizer active/inactive status.
            await this.adminOrganizerModel.setOrganizerActiveStatus(organizerId, newStatus, currentTime)

            const adminActivity = {
                "admin_user_id": req.user.admin_id,
                "object_type": commonConstants.ADMIN_ACTIVITY.OBJECT_TYPE.ORGANIZER,
                "object_id": organizerId,
                "activity_type": activityType
            }

            // Insert admin activities.
            await this.adminOrganizerModel.createAdminActivities(adminActivity);

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in getOrganizerStaff:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }
}

module.exports = adminOrganizerService;