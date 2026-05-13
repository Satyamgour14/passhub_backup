import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
import folderConstants from "~/constants/folderConstants";

/**
 * creating CustomerEventModel object for access the database 
 */
class customerEventService {

    constructor({ CustomerEventModel, SearchModel, logger, commonHelpers, DateTimeUtil }) {
        this.CustomerEventModel = CustomerEventModel;
        this.SearchModel = SearchModel;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.DateTimeUtil = DateTimeUtil;
    }

    /**
     * Customer event details services.
     * @param {*} req 
     * @returns 
     */
    async customerEventDetails(req) {
        try {
            // Fetch event id.
            const eventId = await this.commonHelpers.decrypt(req.params.event_id);

            const currentDate = this.DateTimeUtil.getCurrentDate();

            // Check for valid event.
            const checkValidEvent = await this.CustomerEventModel.validateEvents(eventId);

            if (checkValidEvent.length === 0) {

                // Return invalid event id response.
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_EVENT_ID');

            }
            // Fetch customer event details 
            const fetchCustomerEventDetails = await this.CustomerEventModel.fetchCustomerEventDetails(parseInt(eventId), req.user.user_id);

            if (fetchCustomerEventDetails) {

                // Update event view counts. 
                await this.CustomerEventModel.updateEventViewCount(eventId, fetchCustomerEventDetails.view_count + 1);
            }

            fetchCustomerEventDetails.event_id = this.commonHelpers.encrypt(fetchCustomerEventDetails.event_id); // Encrypted event_id
            fetchCustomerEventDetails.organizer_id = this.commonHelpers.encrypt(fetchCustomerEventDetails.organizer_id);  // Encrypted organizer_id

            // Set organizer profile image path
            const organizerImage = !fetchCustomerEventDetails.organizer_image
                ? folderConstants.DEFAULT.USERS_DEFAULT_IMAGE
                : fetchCustomerEventDetails.organizer_image;

            fetchCustomerEventDetails.organizer_image = organizerImage;

            // Return organizer response.
            const data = {
                "event_id": fetchCustomerEventDetails.event_id,
                "event_name": fetchCustomerEventDetails.event_name,
                "description": fetchCustomerEventDetails.description,
                "start_date": fetchCustomerEventDetails.start_date,
                "end_date": fetchCustomerEventDetails.end_date,
                'start_at': fetchCustomerEventDetails.start_at,
                'end_at': fetchCustomerEventDetails.end_at,
                'time_zone': fetchCustomerEventDetails.time_zone,
                'address': fetchCustomerEventDetails.address,
                'latitude': fetchCustomerEventDetails.latitude, 
                'longitude': fetchCustomerEventDetails.longitude, 
                'isSold': fetchCustomerEventDetails.isSold, 
                'event_type': fetchCustomerEventDetails.event_type,
                'currency_id': fetchCustomerEventDetails.currency_id,
                'min_price': fetchCustomerEventDetails.min_price,
                'max_price': fetchCustomerEventDetails.max_price,
                'favourite_status': fetchCustomerEventDetails.favourite_status,
                'is_past_event': fetchCustomerEventDetails.end_date < currentDate ? 1 : 0,
                'cover_image': fetchCustomerEventDetails.cover_image,
                "organizer_details": {
                    "organizer_id": fetchCustomerEventDetails.organizer_id,
                    'first_name': fetchCustomerEventDetails.first_name,
                    'last_name': fetchCustomerEventDetails.last_name,
                    'organization_name': fetchCustomerEventDetails.organization_name,
                    'organizer_image': fetchCustomerEventDetails.organizer_image
                }
            }

            // Return true response.
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', data);


        } catch (error) {
            this.logger.error('Error in customerEventDetails:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Fetch event tickets for booking services.
     * @param {*} req 
     * @returns 
     */
    async fetchEventsTickets(req) {

        try {
            // Decoded event_id
            const eventId = await this.commonHelpers.decrypt(req.params.event_id);

            // Check valid event id.
            const checkValidEventId = await this.CustomerEventModel.validateEvents(eventId);

            if (checkValidEventId.length === 0) {

                // Return invalid event id response.
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_EVENT_ID');

            }

            // Fetch event booking tickets.
            const fetchEventBookingTickets = await this.CustomerEventModel.fetchTicketBooking(eventId);

            // Encrypted events id.
            await this.commonHelpers.encryptObjectKey(fetchEventBookingTickets, 'ticket_id');

            const data = {
                "currency_id": checkValidEventId[0].currency_id,
                "event_type": checkValidEventId[0].event_type,
                "event_tickets": fetchEventBookingTickets
            }

            // Return booking tickets response.
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', data);


        } catch (error) {
            this.logger.error('Error in fetchEventsTickets:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Fetch home data services.
     * @param {*} req 
     * @returns 
     */
    async fetchHomeData(req) {

        try {
            // Get userId from token.
            const userId = req.user.user_id;

            // Fetch customer latitude/longitude value.
            const fetchCustomerLatLong = await this.SearchModel.fetchlatLong(userId);

            // Get latitude & longitude value from request data.
            const latitude = fetchCustomerLatLong.latitude;
            const longitude = fetchCustomerLatLong.longitude;

            // Set default values.
            let distanceFrom = 0;
            let distanceTo = commonConstants.EVENT.DISTANCE;

            // Set page limit & offset.
            let limit = commonConstants.EVENT.LIMIT;
            let offset = 0;

            // Fetch nearby events data.
            const fetchNearbyEvents = await this.SearchModel.fetchNearbyEventsData(latitude, longitude, userId, limit, offset, distanceFrom, distanceTo, '', '', '', '')
            // Encrypted nearby events id.
            await this.commonHelpers.encryptObjectKey(fetchNearbyEvents, 'id');

            // Fetch based on events data.
            const fetchBasedOnViewEvents = await this.SearchModel.fetchBasedOnBookingEventsData(latitude, longitude, userId, limit, offset, distanceFrom, distanceTo, '', '', '', '')
            // Encrypted nearby events id.
            await this.commonHelpers.encryptObjectKey(fetchBasedOnViewEvents, 'id');


            // Response data.
            const data = {
                'nearby_events': {
                    'event_list': fetchNearbyEvents
                },
                'based_on_your_view': {
                    'event_list': fetchBasedOnViewEvents
                }

            }

            // Return true response.
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', data);


        } catch (error) {
            this.logger.error('Error in fetchHomeData:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * save event feedback service function
     * @param {*} requestBody 
     * @param {*} requestParams 
     * @param {*} userData 
     * @returns 
     */
    async eventFeedbacks(requestBody, requestParams, userData) {
        try {
            const currentTime = this.DateTimeUtil.getCurrentDateTime();
            // decrypt event id
            const eventId = await this.commonHelpers.decrypt(requestParams.event_id)

            // checking event id existance
            const isValidEvent = await this.CustomerEventModel.validateEvents(eventId);
            if (isValidEvent.length === 0) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_NOT_FOUND');
            }

            // prepare feedback object
            const feedbackObj = {
                'reportedBy': userData.user_id,
                'eventId': eventId,
                'comment': requestBody.comment,
                'reportedAt': currentTime
            }

            // save feedback
            const result = await this.CustomerEventModel.saveFeedbacks(feedbackObj);
            if (!result) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FEEDBACK_CREATION_FAILED');
            }

            // Return success response.
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in eventFeedbacks:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

}

module.exports = customerEventService;