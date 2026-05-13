import BaseModel from '~/models/BaseModel'
import commonConstants from '~/constants/commonConstants';

class SearchModel extends BaseModel {

    constructor({ db }) {
        super();
        this.db = db;
    }

    /**
     * Query for fetch popular organizer data.
     * @param {*} query 
     * @param {*} userId 
     * @param {*} limit 
     * @param {*} offset 
     * @param {*} search 
     * @param {*} tableName 
     * @returns 
     */
    async fetchPopularOrganizerData(latitudeValue, longitudeValue, userIdValue, limitValue, offsetValue, distanceFromValue, distanceToValue, searchValue) {
        return await this.fetchMultipleResults(`fetch_popular_organizers(?,?,?,?,?,?,?,?)`, [latitudeValue, longitudeValue, userIdValue, limitValue, offsetValue, distanceFromValue, distanceToValue, searchValue]);
    }

    /**
     * Fetch new trending organizers data.
     * @param {*} query 
     * @param {*} userId 
     * @param {*} limit 
     * @param {*} offset 
     * @param {*} search 
     * @param {*} tableName 
     * @returns 
     */
    async fetchNewTrendingOrganizerData(latitudeValue, longitudeValue, userIdValue, limitValue, offsetValue, distanceFromValue, distanceToValue, searchValue) {
        return await this.fetchMultipleResults(`fetch_new_trending_organizers(?,?,?,?,?,?,?,?)`, [latitudeValue, longitudeValue, userIdValue, limitValue, offsetValue, distanceFromValue, distanceToValue, searchValue])
    }


    /**
     * Query for fetch new organizers data.
     * @param {*} query 
     * @param {*} userId 
     * @param {*} limit 
     * @param {*} offset 
     * @param {*} search 
     * @param {*} tableName 
     * @returns 
     */
    async fetchNewOrganizerData(latitudeValue, longitudeValue, userIdValue, limitValue, offsetValue, distanceFromValue, distanceToValue, searchValue) {
        return await this.fetchMultipleResults(`fetch_new_organizers(?,?,?,?,?,?,?,?)`, [latitudeValue, longitudeValue, userIdValue, limitValue, offsetValue, distanceFromValue, distanceToValue, searchValue]);
    }

    /**
     * Query for fetch latitude & longitude values form users table.
     * @param {*} userId 
     * @returns 
     */
    async fetchlatLong(userId) {
        return await this.fetchSingleResult(`fetch_lat_long(?)`, [userId]);
    }

    /**
     * Query for fetch nearby events list.
     * @param {*} latitudeValue 
     * @param {*} longitudeValue 
     * @param {*} userIdValue 
     * @param {*} limitValue 
     * @param {*} offsetValue 
     * @param {*} distanceFromValue 
     * @param {*} distanceToValue 
     * @param {*} eventTypeValue 
     * @param {*} startDateValue 
     * @param {*} endDateValue 
     * @param {*} searchValue 
     * @returns 
     */
    async fetchNearbyEventsData(latitudeValue, longitudeValue, userIdValue, limitValue, offsetValue, distanceFromValue, distanceToValue, eventTypeValue = '', startDateValue = '', endDateValue = '', searchValue = '') {
        return await this.fetchMultipleResults(`fetch_nearby_events(?,?,?,?,?,?,?,?,?,?,?)`, [latitudeValue, longitudeValue, userIdValue, limitValue, offsetValue, distanceFromValue, distanceToValue, eventTypeValue, startDateValue, endDateValue, searchValue]);
    }

    /**
     * Query for fetch trending events list.
     * @param {*} latitudeValue 
     * @param {*} longitudeValue 
     * @param {*} userIdValue 
     * @param {*} limitValue 
     * @param {*} offsetValue 
     * @param {*} eventTypeValue 
     * @param {*} startDateValue 
     * @param {*} endDateValue 
     * @param {*} distanceFromValue 
     * @param {*} distanceToValue 
     * @param {*} searchValue 
     * @returns 
     */
    async fetchTrendingEventsData(latitudeValue, longitudeValue, userIdValue, limitValue, offsetValue, eventTypeValue = '', startDateValue = '', endDateValue = '', distanceFromValue, distanceToValue, searchValue = "") {
        return await this.fetchMultipleResults(`fetch_trending_events(?,?,?,?,?,?,?,?,?,?,?)`, [latitudeValue, longitudeValue, userIdValue, limitValue, offsetValue, eventTypeValue, startDateValue, endDateValue, distanceFromValue, distanceToValue, searchValue]);
    }

    /**
     * Query for fetch based on booking events list.
     * @param {*} latitudeValue 
     * @param {*} longitudeValue 
     * @param {*} userIdValue 
     * @param {*} limitValue 
     * @param {*} offsetValue 
     * @param {*} distanceFromValue 
     * @param {*} distanceToValue 
     * @param {*} eventTypeValue 
     * @param {*} startDateValue 
     * @param {*} endDateValue 
     * @param {*} searchValue 
     * @returns 
     */
    async fetchBasedOnBookingEventsData(latitudeValue, longitudeValue, userIdValue, limitValue, offsetValue, distanceFromValue, distanceToValue, eventTypeValue = '', startDateValue = '', endDateValue = '', searchValue = '') {
        return await this.fetchMultipleResults(`fetch_basedon_booking_events(?,?,?,?,?,?,?,?,?,?,?)`, [latitudeValue, longitudeValue, userIdValue, limitValue, offsetValue, distanceFromValue, distanceToValue, eventTypeValue, startDateValue, endDateValue, searchValue]);
    }


    /**
     * fetch organization events list
     * @param {*} limit 
     * @param {*} offset 
     * @param {*} fetchType 
     * @param {*} organizationId 
     */
    async fetchOrganizationEventList(organizationId, customerId, stagingStatus, limit, offset) {
        return await this.fetchMultipleResults(`fetch_organization_events_list(?,?,?,?,?)`, [organizationId, customerId, stagingStatus, limit, offset])
    }

    /**
     * Create query for search organizers data.
     * @param {*} fetchOrganizerType 
     * @param {*} searchData 
     * @returns 
     */
    async searchOrganizer(fetchOrganizerType, searchData) {
        var responseData;

        if (fetchOrganizerType === commonConstants.EVENT.TRENDING.POPULAR) { // For popular organizers data.

            // Fetch popular organizers data.
            const fetchPopularOrganizerData = await this.fetchPopularOrganizerData(searchData.latitude, searchData.longitude, searchData.userId, searchData.limit, searchData.offset, searchData.distanceFrom, searchData.distanceTo, searchData.searchTerm)

            
            // Response data.
            responseData = {
                "resultData": fetchPopularOrganizerData
            }

        } else if (fetchOrganizerType === commonConstants.EVENT.TRENDING.NEW) { // For new trending organizers data.

            // Fetch new trending organizers data.
            const fetchNewTrendingOrganizerData = await this.fetchNewTrendingOrganizerData(searchData.latitude, searchData.longitude, searchData.userId, searchData.limit, searchData.offset, searchData.distanceFrom, searchData.distanceTo, searchData.searchTerm);

            // Response data.
            responseData = {
                "resultData": fetchNewTrendingOrganizerData
            }

        } else if (fetchOrganizerType === commonConstants.EVENT.TRENDING.NEW_ORGANIZER) { // For new organizers data.

            // Fetch new organizers data.
            const fetchNewOrganizerData = await this.fetchNewOrganizerData(searchData.latitude, searchData.longitude, searchData.userId, searchData.limit, searchData.offset, searchData.distanceFrom, searchData.distanceTo, searchData.searchTerm);
            
            // Response data.
            responseData = {
                "resultData": fetchNewOrganizerData
            }

        } else { // Fetch all categorized

            // Set default limit.
            var defaultLimit = commonConstants.EVENT.ORGANIZERS.DEFAULT_LIMIT;

            const [fetchAllPopularOrganizerData, fetchAllNewTrendingOrganizer, fetchAllNewOrganizer] = await Promise.all([

                this.fetchPopularOrganizerData(searchData.latitude, searchData.longitude, searchData.userId, defaultLimit, 0, searchData.distanceFrom, searchData.distanceTo, searchData.searchTerm),

                this.fetchNewTrendingOrganizerData(searchData.latitude, searchData.longitude, searchData.userId, defaultLimit, 0, searchData.distanceFrom, searchData.distanceTo, searchData.searchTerm),

                this.fetchNewOrganizerData(searchData.latitude, searchData.longitude, searchData.userId, defaultLimit, 0, searchData.distanceFrom, searchData.distanceTo, searchData.searchTerm)
            ])

            // Response data.
            responseData = {
                "popular_organizers": fetchAllPopularOrganizerData,
                "new_trending_organizers": fetchAllNewTrendingOrganizer,
                "new_organizers": fetchAllNewOrganizer
            }
        }

        return responseData;
    }

    /**
     * Create query for search events data.
     * @param {*} fetchEventType 
     * @param {*} searchData 
     * @returns 
     */
    async searchEvent(fetchEventType, searchData) {
        var responseData;

        if (fetchEventType === commonConstants.EVENT.DISPLAY.NEARBY) { // Near by events list.

            const fetchPublishedEvents = await  this.fetchNearbyEventsData(searchData.latitude, searchData.longitude, searchData.userId, searchData.limit, searchData.offset, searchData.distance_from, searchData.distance_to, searchData.event_type, searchData.start_date, searchData.end_date, searchData.searchTerm);

            // Response data.
            responseData = {
                "resultData": fetchPublishedEvents
            }

        } else if (fetchEventType === commonConstants.EVENT.DISPLAY.BASED_ON_BOOKING) { // Based on booking events list.

            const fetchBasedOnBookingEvents = await  this.fetchBasedOnBookingEventsData(searchData.latitude, searchData.longitude, searchData.userId, searchData.limit, searchData.offset, searchData.distance_from, searchData.distance_to, searchData.event_type, searchData.start_date, searchData.end_date, searchData.searchTerm)

            // Response data.
            responseData = {
                "resultData": fetchBasedOnBookingEvents
            }

        } else if (fetchEventType === commonConstants.EVENT.DISPLAY.ORGANIZERS_EVENT) { // organizers events list for organizer details screen.

            const fetchOrganizerEventsList = await this.fetchOrganizationEventList(searchData.organizationId, searchData.userId, searchData.stagingStatus, searchData.limit, searchData.offset);

            // Response data.
            responseData = {
                "resultData": fetchOrganizerEventsList
            }

        } else {

            const fetchTrendingEvents = await this.fetchTrendingEventsData(searchData.latitude, searchData.longitude, searchData.userId, searchData.limit, searchData.offset, searchData.event_type, searchData.start_date, searchData.end_date, searchData.distance_from, searchData.distance_to, searchData.searchTerm);

            // Response data.
            responseData = {
                "resultData": fetchTrendingEvents
            }

        }
        return responseData;
    }
}

module.exports = SearchModel;