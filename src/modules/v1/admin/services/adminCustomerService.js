import { StatusCodes } from "http-status-codes";
import commonConstants from "~/constants/commonConstants";
import folderConstants from "~/constants/folderConstants";

class adminCustomerService {

    constructor({ adminCustomerModel, logger, commonHelpers, DateTimeUtil }) {
        this.adminCustomerModel = adminCustomerModel;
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
                orderByColumn = 'users.email';
                break;
            default:
                orderByColumn = 'users.id';
        }
    
        // Normalize order value to 'ASC' or 'DESC'
        const sortOrder = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    
        return { orderByColumn, sortOrder };
    }

    /**
     * Create service for admin customer list.
     * @param {*} req 
     * @returns 
     */
    async getCustomers(requestQuery) {
        try {

            var page_no = requestQuery.pageNo;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }
            let limit = commonConstants.EVENT.LIMIT,
                offset = (page_no - 1) * limit;

            // search data
            let search = requestQuery.search || "";

            const { orderByColumn, sortOrder } =  await this.getSorting(requestQuery.orderBy, requestQuery.order);

            // Fetch customer list record.
            const customerList = await this.adminCustomerModel.getCustomers(search, limit, offset, orderByColumn, sortOrder);

            customerList.forEach(value => {
                // Encrypted events id
                value.id = this.commonHelpers.encrypt(value.id);
                value.image = value.image ? value.image : folderConstants.DEFAULT.USERS_DEFAULT_IMAGE;
            });

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { customerList });

        } catch (error) {
            this.logger.error('Error in customerList:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }

    }

    /**
     * Create service for admin customer details.
     * @param {*} req 
     * @returns 
     */
    async customerDetails(req) {

        try {
            // Decrypt customer id.
            const decryptId = await this.commonHelpers.decrypt(req.params.customerId);

            // Get customer details.
            const customerDetails = await this.adminCustomerModel.getCustomerDetails(decryptId);

            if (!customerDetails.id) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_CUSTOMER');
            }

            // Encrypt customer id.
            customerDetails.id = this.commonHelpers.encrypt(customerDetails.id);
            customerDetails.image = customerDetails.image ? customerDetails.image : folderConstants.DEFAULT.USERS_DEFAULT_IMAGE;

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', customerDetails);

        } catch (error) {
            this.logger.error('Error in customerDetails:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Create service for admin customer events list.
     * @param {*} req 
     * @returns 
     */
    async getCustomerPurchasedEvents(req) {
        try {
            // Decrypt customer id.
            const customerId = await this.commonHelpers.decrypt(req.params.customerId);

            // Validate customer.
            const isValidCustomer = await this.adminCustomerModel.getCustomerCurrentStatus(customerId);
            if (!isValidCustomer) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_CUSTOMER');
            }

            var page_no = req.query.pageNo;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }
            let limit = commonConstants.EVENT.LIMIT,
                offset = (page_no - 1) * limit;

            // Get customer events list
            const customerEventList = await this.adminCustomerModel.getCustomerPurchasedEvents(customerId, limit, offset);
            customerEventList.forEach(value => {
                // Encrypt events id
                value.id = this.commonHelpers.encrypt(value.id);
                value.startDate = this.DateTimeUtil.changeFormat(value.startDate, "YYYY-MM-DD")
                value.endDate = this.DateTimeUtil.changeFormat(value.endDate, "YYYY-MM-DD")
            });

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { customerEventList });

        } catch (error) {
            this.logger.error('Error in customerEventsList:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Create service for admin customer favourite list.
     * @param {*} req 
     * @returns 
     */
    async getCustomersFavourites(req) {
        try {
            // Decrypt customer id.
            const customerId = await this.commonHelpers.decrypt(req.params.customerId);
            const isValidCustomer = await this.adminCustomerModel.getCustomerCurrentStatus(customerId);
            if (!isValidCustomer) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_CUSTOMER');
            }

            var page_no = req.query.pageNo;

            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }
            let limit = commonConstants.EVENT.LIMIT,
                offset = (page_no - 1) * limit;

            // Get customer favourite list
            const customerFavouriteList = await this.adminCustomerModel.getCustomersFavourites(customerId, limit, offset);

            customerFavouriteList.forEach(value => {
                // Encrypt favourite id
                value.id = this.commonHelpers.encrypt(value.id);
                value.image = value.image ? value.image : folderConstants.DEFAULT.USERS_DEFAULT_IMAGE;
            });

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { customerFavouriteList });
        } catch (error) {
            this.logger.error('Error in getCustomersFavourites:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * Create service for change active/inactive status.
     * @param {*} req 
     * @returns 
     */
    async changeCustomerStatus(req) {

        try {
            const currentTime = this.DateTimeUtil.getCurrentDateTime();

            // Decrypt customer id.
            const customerId = await this.commonHelpers.decrypt(req.params.customerId);

            const isValidCustomer = await this.adminCustomerModel.getCustomerCurrentStatus(customerId);

            if (!isValidCustomer) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_CUSTOMER');
            }

            var newStatus = "";
            var activityType = "";
            if (isValidCustomer.status == 1) {
                newStatus = 0
                activityType = commonConstants.ADMIN_ACTIVITY.ACTION_TYPE.INACTIVE_CUSTOMER
            } else {
                newStatus = 1
                activityType = commonConstants.ADMIN_ACTIVITY.ACTION_TYPE.ACTIVE_CUSTOMER
            }

            // Update customer active/inactive status.
            await this.adminCustomerModel.setCustomerActiveStatus(customerId, newStatus, currentTime)

            const adminActivity = {
                "admin_user_id": req.user.admin_id,
                "object_type": commonConstants.ADMIN_ACTIVITY.OBJECT_TYPE.CUSTOMER,
                "object_id": customerId,
                "activity_type": activityType
            }

            // Insert admin activities.
            await this.adminCustomerModel.createAdminActivities(adminActivity);

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in changeCustomerStatus:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }
}

module.exports = adminCustomerService;