import BaseModel from '~/models/BaseModel';

class CustomerModel extends BaseModel {
    constructor({ db }) {
        super();
        this.db = db;
    }

    /**
     * Fetch valid favourite events.
     * @param {*} decodeIdValue 
     * @returns 
     */
    async validateEventId(eventIdValue) {
        return await this.fetchSingleResult('validate_eventId(?)', [eventIdValue]);
    }

    /**
     * Fetch valid favourite organizers.
     * @param {*} decodeIdValue 
     * @returns 
     */
    async validateOrganizerId(organizerIdValue) {
        return await this.fetchSingleResult('validate_organizerId(?)', [organizerIdValue]);
    }

    /**
     * Query for fetch favourite events list
     * @param {*} query 
     * @param {*} limit 
     * @param {*} offset 
     * @param {*} tableName 
     * @returns 
     */
    async fetchFavouriteEvents(userIdValue, limitValue, offsetValue) {
        return await this.fetchMultipleResults('fetch_favourite_events(?,?,?)', [userIdValue, limitValue, offsetValue]);
    }

    /**
     * Query for fetch favourite organizers list.
     * @param {*} query 
     * @param {*} tableName 
     * @param {*} userId 
     * @returns 
     */
    async fetchFavouriteOrganizers(userIdValue, limitValue, offsetValue) {
        return await this.fetchMultipleResults('fetch_favourite_organizers(?,?,?)', [userIdValue, limitValue, offsetValue]);
    }

    /**
     * Set or unset favorite status.
     * @param {*} userIdValue 
     * @param {*} objectIdValue 
     * @param {*} objectTypeValue 
     */
    async setUnsetFavoriteStatus(userIdValue, objectIdValue, objectTypeValue) {
        await this.executeProcedure('set_unset_favorite_status(?,?,?, @return_id)', [userIdValue, objectIdValue, objectTypeValue]);
        const returnId = await this.db.select(this.db.raw('@return_id as returnId'));
        return returnId[0].returnId !== undefined ? true : false;
    }
}

module.exports = CustomerModel;
