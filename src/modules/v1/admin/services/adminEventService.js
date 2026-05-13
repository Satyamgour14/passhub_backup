import { StatusCodes } from "http-status-codes";
import commonConstants from "~/constants/commonConstants";
import folderConstants from "~/constants/folderConstants";

class adminEventService {

    constructor({ adminEventModel, logger, commonHelpers, DateTimeUtil }) {
        this.adminEventModel = adminEventModel;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.DateTimeUtil = DateTimeUtil;
    }


    async getSorting(column = 'startDate', order = 'asc') {
        let orderByColumn;
        switch (column) {
            case 'title':
                orderByColumn = 'eventName';
                break;
            case 'startDate':
                orderByColumn = 'startDate';
                break;
            case 'endDate':
                orderByColumn = 'endDate';
                break;
            case 'organizerName':
                orderByColumn = 'organizerName';
                break;
            default:
                orderByColumn = 'startDate';
        }
    
        // Normalize order value to 'ASC' or 'DESC'
        const sortOrder = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    
        return { orderByColumn, sortOrder };
    }

    /**
     * Create service for admin event list.
     * @param {*} req 
     * @returns 
     */
    async getEvents(req) {
        try {
            const currentDate = this.DateTimeUtil.getCurrentDate()

            var page_no = req.query.pageNo;

            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }
            let limit = commonConstants.EVENT.LIMIT,
                offset = (page_no - 1) * limit;

            // search data
            let search = req.query.search;

            const defaultValue = "";

            // set organizer id
            const organizerid = !req.query.organizerId
                ? defaultValue
                : await this.commonHelpers.decrypt(req.query.organizerId);

            // set event status
            const eventStatus = req.query.eventStatus == 0 ? 0 : 1;

            // set event type 
            const pastOrUpcomming = !req.query.type ? defaultValue : req.query.type;

            // set start date
            const start_date_filter = !req.query.startDate
                ? defaultValue
                : this.DateTimeUtil.changeFormat(req.query.startDate, 'YYYY-MM-DD');

            // set end date
            const end_date_filter = !req.query.endDate
                ? defaultValue
                : this.DateTimeUtil.changeFormat(req.query.endDate, 'YYYY-MM-DD');

            // set fund release status
            const fund_release_filter = !req.query.fundRelease
                ? defaultValue
                : req.query.fundRelease;


            const { orderByColumn, sortOrder } =  await this.getSorting(req.query.orderBy, req.query.order);

            //Fetch event list.
            const eventList = await this.adminEventModel.getEvents(eventStatus, search, start_date_filter, end_date_filter, fund_release_filter, organizerid, pastOrUpcomming, offset, limit, currentDate, orderByColumn, sortOrder);

            eventList.forEach(value => {
                // Encrypted events id
                value.id = this.commonHelpers.encrypt(value.id);
                value.startDate = this.DateTimeUtil.changeFormat(value.startDate, "YYYY-MM-DD")
                value.endDate = this.DateTimeUtil.changeFormat(value.endDate, "YYYY-MM-DD")
            })

            const responseData = {
                'eventList': eventList
            };

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);

        } catch (error) {
            this.logger.error('Error in getAllEvents:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Create service for admin event details. 
     * @param {*} req 
     * @returns 
     */
    async eventDetails(req) {
        try {
            const eventId = await this.commonHelpers.decrypt(req.params.eventId);
            const fetchEventDetails = await this.adminEventModel.getEventDetails(eventId);

            if (!fetchEventDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_NOT_FOUND');
            }

            // Get all tickets in a variable.
            var tickets = fetchEventDetails.tickets;

            // Create function for extract soldAmount values
            function getSoldAmounts(ticketArray) {
                return ticketArray.map(ticket => ticket.soldAmount);
            }

            // Make ticket sold amount in an array.
            const soldAmounts = getSoldAmounts(tickets);

            // Get sum of tickets sold total amount. 
            function sumArray(soldAmounts) {
                return soldAmounts.reduce((total, num) => total + num, 0);
            }

            // encrypt event id
            fetchEventDetails.eventDetails.id = await this.commonHelpers.encrypt(fetchEventDetails.eventDetails.id);
            fetchEventDetails.eventDetails.startDate = this.DateTimeUtil.changeFormat(fetchEventDetails.eventDetails.startDate, "YYYY-MM-DD")
            fetchEventDetails.eventDetails.endDate = this.DateTimeUtil.changeFormat(fetchEventDetails.eventDetails.endDate, "YYYY-MM-DD")
            fetchEventDetails.eventDetails.profileImage = fetchEventDetails.eventDetails.profileImage ? fetchEventDetails.eventDetails.profileImage : folderConstants.DEFAULT.USERS_DEFAULT_IMAGE;

            // Return total sold amount.
            fetchEventDetails.totalSoldAmount = sumArray(soldAmounts);

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', fetchEventDetails);

        } catch (error) {
            this.logger.error('Error in eventDetails:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Craete service for admin event delete.
     * @param {*} req 
     * @returns 
     */
    async deleteEvent(req) {
        try {

            const eventId = await this.commonHelpers.decrypt(req.params.eventId);
            // check event id existance
            const fetchEventDetails = await this.adminEventModel.getEventDetails(eventId);
            if (!fetchEventDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_NOT_FOUND');
            }

            await this.adminEventModel.setEventDelete(eventId, req.user.admin_id, this.DateTimeUtil.getCurrentDateTime());

            const adminActivity = {
                "admin_user_id": req.user.admin_id,
                "object_type": commonConstants.ADMIN_ACTIVITY.OBJECT_TYPE.EVENT,
                "object_id": eventId,
                "activity_type": commonConstants.ADMIN_ACTIVITY.ACTION_TYPE.DELETE_EVENT
            }

            // Insert admin activities.
            await this.adminEventModel.createAdminActivities(adminActivity);

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in deleteEvent:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Create service for admin event release fund.
     * @param {*} req 
     * @returns 
     */
    async releaseEventFund(req) {
        try {

            const eventId = await this.commonHelpers.decrypt(req.params.eventId);
            // check event id existance
            const fetchEventDetails = await this.adminEventModel.getEventDetails(eventId);
            if (!fetchEventDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_NOT_FOUND');
            }

            await this.adminEventModel.setEventFundRelease(eventId);

            const adminActivity = {
                "admin_user_id": req.user.admin_id,
                "object_type": commonConstants.ADMIN_ACTIVITY.OBJECT_TYPE.EVENT,
                "object_id": eventId,
                "activity_type": commonConstants.ADMIN_ACTIVITY.ACTION_TYPE.EVENT_FUND_RELEASED
            }

            // Insert admin activities.
            await this.adminEventModel.createAdminActivities(adminActivity);

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in releaseEventFund:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }
}

module.exports = adminEventService;