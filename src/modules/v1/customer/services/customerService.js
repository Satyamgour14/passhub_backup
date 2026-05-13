import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
import segmentConstants from '~/constants/segmentConstants';
import folderConstants from "~/constants/folderConstants";

/**
 * creating OrganizerModel object for access the database 
 */
class customerService {

    constructor({ customerModel, logger, commonHelpers, SegmentService }) {
        this.customerModel = customerModel;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.SegmentService = SegmentService;
    }

    /**
     * Change event/organizer favourite status services.
     * @param {*} req 
     * @returns 
     */
    async changeFavouriteStatus(req) {
        try {
            // Get userId from token.
            const userId = req.user.user_id;

            // Id decoded.
            const decodeId = await this.commonHelpers.decrypt(req.body.object_id);

            let segmentName = null;
            // Check for event type. 
            if (req.body.object_type === commonConstants.EVENT.OBJECT_TYPE.EVENT) {

                // Check for valid event.
                const checkValidEvent = await this.customerModel.validateEventId(decodeId);

                if (!checkValidEvent) {

                    // Return invalid event id response.
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_EVENT_ID');
                }

            } else { // Check for organizer type.

                // Check for valid organizer.
                const checkValidOrganizer = await this.customerModel.validateOrganizerId(decodeId);

                if (!checkValidOrganizer) {

                    // Return invalid organizer id response.
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_ORGANIZER_ID');
                }
                segmentName = await this.commonHelpers.prepSegmentTemplate(segmentConstants.NOTIFICATION_SEGMENT.FAV_ORG.TEMPLATE, {organizerId:decodeId});
            }

            // set/unset favourite status for object (event, organizer)
            const setUnsetResult = await this.customerModel.setUnsetFavoriteStatus(userId, decodeId, req.body.object_type);
            if (!setUnsetResult) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAVORITE_STATUS_UPDATE_FAILED');
            }

            if (req.body.object_type === commonConstants.EVENT.OBJECT_TYPE.ORGANIZER) {
                const appTypes = commonConstants.USER_TYPE;
                // assing segment
                await this.SegmentService.assignOrUnassignSegment(segmentName, userId, req.body.action_type, appTypes.CUSTOMER);
            }

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error(error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Event/Organizer favourite list services.
     * @param {*} req 
     * @returns 
     */
    async eventsOrganizersFavouriteList(req) {

        try {
            // Get userId from token.
            const userId = req.user.user_id;

            // Fetch page no. from request.
            let pageNo = req.query.page_no;
            if (pageNo <= 0 || pageNo === undefined) {
                pageNo = 1;
            }

            // Set page limit & offset.
            let limit = commonConstants.EVENT.LIMIT,
                offset = (pageNo - 1) * limit;

            if (req.query.object_type === commonConstants.EVENT.OBJECT_TYPE.EVENT) {

                const fetchFavouriteEvents = await  this.customerModel.fetchFavouriteEvents(userId, limit, offset);

                // Encrypted events id.
                fetchFavouriteEvents.forEach((value, index) => {
                    value.id = this.commonHelpers.encrypt(value.id);
                });

                // Response data.
                const data = {
                    'event_list': fetchFavouriteEvents
                }

                // Return Events list response.
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', data);

            } else {

                const fetchFavouriteOrganizers = await this.customerModel.fetchFavouriteOrganizers(userId, limit, offset);

                // Encrypted organizer id.
                fetchFavouriteOrganizers.forEach((value, index) => {
                    value.organizer_id = this.commonHelpers.encrypt(value.organizer_id);
                    value.user_image_relative_path = value.user_image_relative_path ? value.user_image_relative_path : folderConstants.DEFAULT.USERS_DEFAULT_IMAGE
                });

                // Response data.
                const data = {
                    'organizer_list': fetchFavouriteOrganizers
                }

                // Return organizer list response.
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', data);
            }

        } catch (error) {
            this.logger.error(error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }
}

module.exports = customerService;