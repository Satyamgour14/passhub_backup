import { StatusCodes } from "http-status-codes";
import folderConstants from "~/constants/folderConstants";

/**
 * creating OrganizerModel object for access the database 
 */
class organizerService {

    constructor({ organizerModel, logger, commonHelpers }) {
        this.organizerModel = organizerModel;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
    }

    /**
     * Organizers details services.
     * @param {*} req 
     * @returns 
     */
    async organizerDetails(req) {

        try {
            // Get userId from token.
            const userId = req.user.user_id;

            // Decoded event_id
            const organizerId = await this.commonHelpers.decrypt(req.params.organizer_id);

            // Fetch organizer details.
            const fetchOrganizerDetails = await this.organizerModel.fetchOrganizerData(userId, organizerId);

            // If invalid organizer.
            if (!fetchOrganizerDetails.organizer_id) {
                // Return invalid organizer response.
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_ORGANIZER_ID');
            }

            // Encrypted organizers id.
            fetchOrganizerDetails.organizer_id = this.commonHelpers.encrypt(fetchOrganizerDetails.organizer_id);
            fetchOrganizerDetails.organization_id = this.commonHelpers.encrypt(fetchOrganizerDetails.organization_id);

            const organizerPicture = !fetchOrganizerDetails.organizer_picture
                ? folderConstants.DEFAULT.USERS_DEFAULT_IMAGE
                : fetchOrganizerDetails.organizer_picture

            fetchOrganizerDetails.organizer_picture = organizerPicture;

            // fetch all gallery images
            const fetchGalleryPictures = await this.organizerModel.fetchGalleryImages(organizerId);

            // Get multiple images in single array. 
            var galleryImg = [];
            fetchGalleryPictures.forEach((value, index) => {
                galleryImg.push(value.gallery_image);
            });

            // Set gallery response with organizer details. 
            fetchOrganizerDetails.gallery_images = galleryImg;

            // Return organizer response.
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', fetchOrganizerDetails);

        } catch (error) {
            this.logger.error('Error in organizerDetails:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }

    }
}

module.exports = organizerService;