import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
import folderConstants from "~/constants/folderConstants";
/**
 * creating SearchModel object for access the database 
 */
class searchService {

    constructor({ SearchModel, logger, commonHelpers }) {
        this.SearchModel = SearchModel;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
    }

    /**
     * encrypt organizer id and set profile image url
     * @param {*} objects 
     */
    async encryptOrganizerIdAndSetImageUrl(objects) {

        objects.forEach((value) => {
            value.id = this.commonHelpers.encrypt(value.id);

            // prepare profile image path
            value.user_image_relative_path = !value.user_image_relative_path
                ? folderConstants.DEFAULT.USERS_DEFAULT_IMAGE
                : value.user_image_relative_path;
        })
    }


    /**
     * Search organizers services.
     * @param {*} req 
     * @returns 
     */
    async searchOrganizer(req) {

        try {
            // Get userId from token.
            const userId = req.user.user_id;

            // Get page no. from request.
            let pageNo = req.query.page_no;

            if (pageNo <= 0 || pageNo === undefined) {
                pageNo = 1;
            }

            // Get fetch organizers type.
            let fetchOrganizerType = parseInt(req.query.fetchOrganizerType);

            let latitude, longitude;
            if (req.query.latitude && req.query.longitude) {

                latitude = req.query.latitude;
                longitude = req.query.longitude;
            } else {

                // Fetch customer latitude/longitude value.
                const fetchCustomerLatLong = await this.SearchModel.fetchlatLong(userId);

                // Set latitude & longitude value from table
                latitude = fetchCustomerLatLong.latitude;
                longitude = fetchCustomerLatLong.longitude;
            }

            let distanceFrom = req.query.distance_from ? req.query.distance_from : commonConstants.EVENT.ORGANIZERS.MIN_LIMIT; // Set minimum limit 0. 
            let distanceTo = req.query.distance_to ? req.query.distance_to : commonConstants.EVENT.ORGANIZERS.MAX_LIMIT; // Set maximum limit 50.

            var searchTerm = "";
            if (req.query.search !== undefined) {

                // Get search request.
                searchTerm = req.query.search.trim();
            }

            // Set page limit & offset.
            let limit = commonConstants.EVENT.LIMIT,
                offset = (pageNo - 1) * limit;

            const searchData = {
                "latitude": latitude,
                "longitude": longitude,
                "userId": userId,
                "limit": limit,
                "offset": offset,
                "distanceFrom": distanceFrom,
                "distanceTo": distanceTo,
                "searchTerm": searchTerm
            }

            // Fetch organizers record.
            const searchOrganizerData = await this.SearchModel.searchOrganizer(fetchOrganizerType, searchData);

            if (searchOrganizerData.resultData) {
                // encrypt organizer id and set profile image url
                await this.encryptOrganizerIdAndSetImageUrl(searchOrganizerData.resultData);

            } else {
                // encrypt organizer id and set profile image url
                await Promise.all([
                    this.encryptOrganizerIdAndSetImageUrl(searchOrganizerData.popular_organizers),
                    this.encryptOrganizerIdAndSetImageUrl(searchOrganizerData.new_trending_organizers),
                    this.encryptOrganizerIdAndSetImageUrl(searchOrganizerData.new_organizers)
                ]);
            }

            let responseData = {};
            if (fetchOrganizerType === commonConstants.EVENT.TRENDING.POPULAR) { // For popular organizers data.

                // Response data.
                responseData = {
                    "popular_organizers": {
                        'organizer_list': searchOrganizerData.resultData
                    }
                }

            } else if (fetchOrganizerType === commonConstants.EVENT.TRENDING.NEW) { // For new trending organizers data.

                // Response data.
                responseData = {
                    "new_trending_organizers": {
                        'organizer_list': searchOrganizerData.resultData
                    }
                }

            } else if (fetchOrganizerType === commonConstants.EVENT.TRENDING.NEW_ORGANIZER) { // For new organizers data.

                // Response data.
                responseData = {
                    "new_organizers": {
                        'organizer_list': searchOrganizerData.resultData
                    }
                }

            } else { // Fetch all categorized

                // Response data.
                responseData = {
                    "popular_organizers": {
                        'organizer_list': searchOrganizerData.popular_organizers
                    },
                    "new_trending_organizers": {
                        'organizer_list': searchOrganizerData.new_trending_organizers
                    },
                    "new_organizers": {
                        'organizer_list': searchOrganizerData.new_organizers
                    }
                }
            }

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);

        } catch (error) {
            this.logger.error(error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * Search events services.
     * @param {*} req 
     * @returns 
     */
    async searchEvents(req) {

        try {
            // Get userId from token.
            const userId = req.user.user_id;
            const organizationId = req.query.organizationId ? this.commonHelpers.decrypt(req.query.organizationId) : null;
            const stagingStatus = req.query.stagingStatus ? req.query.stagingStatus : null; //past or upcoming 

            var latitude, longitude;
            if (req.query.latitude && req.query.longitude) {

                // Set latitude & longitude value from request.
                latitude = req.query.latitude;
                longitude = req.query.longitude;

            } else {

                // Fetch customer latitude/longitude value.
                const fetchCustomerLatLong = await this.SearchModel.fetchlatLong(userId);

                // Get latitude & longitude value from query.
                latitude = fetchCustomerLatLong.latitude;
                longitude = fetchCustomerLatLong.longitude;
            }

            let distance_from = parseInt(req.query.distance_from)
            let distance_to = parseInt(req.query.distance_to)

            const start_date = req.query.start_date
            const end_date = req.query.end_date

            const fetchEventType = parseInt(req.query.fetchEventType)

            var searchTerm = "";
            if (req.query.search !== undefined) {
                searchTerm = req.query.search.trim();
            }

            // Fetch page no. from request.
            let pageNo = req.query.page_no;
            if (pageNo <= 0 || pageNo === undefined) {
                pageNo = 1;
            }

            // Set page limit & offset.
            let limit = commonConstants.EVENT.LIMIT,
                offset = (pageNo - 1) * limit;

            // Check if distance_from & distance_to both field having values. 
            if ((distance_from || distance_from === 0) && distance_to) {

                // Check distance_from is greater than to distance_to.
                if (distance_from > distance_to) {

                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DISTANCE_NOT_GREATER', '');
                }

                // Get request values.
                distance_from = req.query.distance_from
                distance_to = req.query.distance_to

            } else {

                // Set default values.
                distance_from = 0;
                distance_to = commonConstants.EVENT.DISTANCE;
            }

            const searchData = {
                "latitude": latitude,
                "longitude": longitude,
                "userId": userId,
                "limit": limit,
                "offset": offset,
                "distance_from": distance_from,
                "distance_to": distance_to,
                "event_type": req.query.event_type,
                "start_date": start_date,
                "end_date": end_date,
                "searchTerm": searchTerm,
                "organizationId": organizationId,
                "stagingStatus": stagingStatus //past or upcoming
            }
            
            // Fetch events record.
            const searchEventsData = await this.SearchModel.searchEvent(fetchEventType, searchData);

            if (searchEventsData.resultData) {
                // Encrypted events id.
                await this.commonHelpers.encryptObjectKey(searchEventsData.resultData, 'id');
            }

            // Response data.
            const responseData = {
                'event_list': searchEventsData.resultData
            }

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData);

        } catch (error) {
            this.logger.error(error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

}

module.exports = searchService;