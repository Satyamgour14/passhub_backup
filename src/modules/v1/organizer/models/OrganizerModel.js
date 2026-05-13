import BaseModel from '~/models/BaseModel'

class OrganizerModel extends BaseModel {

    constructor({ db, logger }) {
        super();
        this.db = db;
        this.logger = logger;
    }

    /**
     * Query for fetch organizer details.
     * @param {*} query 
     * @param {*} userId 
     * @param {*} tableName 
     * @returns 
     */
    async fetchOrganizerData(userIdValue, organizerIdValue) {
        try {
            var result = await this.db.raw('call fetch_organizers_details(?,?)', [userIdValue, organizerIdValue]);
            return result[0][0][0];
        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    /**
     * Query for fetch organizer gallery images.
     * @param {*} query 
     * @param {*} limit 
     * @param {*} offset 
     * @param {*} tableName 
     * @returns 
     */
    async fetchGalleryImages(organizerIdValue) {
        try {
            var result = await this.db.raw('call fetch_gallery_images(?)', [organizerIdValue]);
            return result[0][0];
        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

}

module.exports = OrganizerModel;