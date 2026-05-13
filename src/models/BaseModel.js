import knexConfig from "~/config/knexfile";
import logger from "~/utils/logger";
const db = knexConfig;

/**
 * define base model
 */
class BaseModel {

    /**
     * checking admin existance with userID and DeviceId
     * @param {*} query 
     * @returns 
     */
    async checkAdminExistWithDevice(query) {
        const queryResult = await db.raw(`CALL admin_exist_with_device(?,?)`, [query.id, query.device_id]);
        return queryResult[0][0][0];
    }


    /**
     * checking user existance with userID and DeviceId
     * @param {*} query 
     * @returns 
     */
    async checkUserExistWithDevice(query) {
        const queryResult = await db.raw(`CALL user_exist_with_device(?,?)`, [query.id, query.device_id]);
        return queryResult[0][0][0];
    }


    /**
     * truncate all the tables
     * @returns 
     */
    async truncateTables() {
        const queryResult = await db.raw(`CALL truncate_tables()`);
        return queryResult[0];
    }

    async deleteAllSubAdmins() {
        const queryResult = await db.raw(`CALL delete_all_sub_admins()`);
        return queryResult[0];
    }

    /**
     * set user status inactive
     * @param {*} query 
     * @returns 
     */
    async setUserStatusInactive(query) {
        const queryResult = await db.raw(`CALL set_user_inactive(?)`, [query.user_id]);
        return queryResult[0];
    }

    /**
     * set user status active
     * @param {*} query 
     * @returns 
     */
    async setUserStatusActive(query) {
        const queryResult = await db.raw(`CALL set_user_active(?)`, [query.user_id]);
        return queryResult[0];
    }

    /**
     * set user account deleted
     * @param {*} query 
     * @returns 
     */
    async setUserAccountDeleted(query) {
        const queryResult = await db.raw(`CALL set_user_deleted(?,?)`, [query.user_id, query.delete_at]);
        return queryResult[0];
    }

    /**
     * set user account not deleted
     * @param {*} query 
     * @returns 
     */
    async setUserAccountNotDeleted(query) {
        const queryResult = await db.raw(`CALL set_user_not_deleted(?)`, [query.user_id]);
        return queryResult[0];
    }

    /**
     * fetch admin device id
     * @param {*} query 
     * @returns 
     */
    async fetchAdminDeviceId(query) {
        const queryResult = await db.raw(`CALL fetch_admin_device_id(?)`, [query]);
        return queryResult[0][0][0];
    }

    /**
     * fetch user device id
     * @param {*} query 
     * @returns 
     */
    async fetchUserDeviceId(deviceId, appType) {
        const queryResult = await db.raw(`CALL fetch_user_device_id(?,?)`, [deviceId, appType]);
        return queryResult[0][0][0];
    }


    async changeEventDate(updateData) {
        const { startDate, endDate, whereEventId } = updateData;
        const queryResult = await db.raw(`CALL change_event_date(?,?,?)`, [startDate, endDate, whereEventId]);
        return queryResult[0];
    }

    /**
    * Create query for inserting admin activities.
    * @param {*} adminActivity 
    * @returns 
    */
    async createAdminActivities(adminActivity) {
        try {
            const { admin_user_id, object_type, object_id, activity_type } = adminActivity;
            var result = await db.raw('call create_admin_activities(?,?,?,?, @return_id)', [admin_user_id, object_type, object_id, activity_type]).then(res => db.select(db.raw('@return_id as return_id')));

            return result[0].return_id;

        } catch (error) {
            logger.error('Error in createAdminActivities:', error);
            return error;
        }
    }


    async isValidUser(userId) {
        try {
            const result = await db.raw(`CALL is_valid_user(?)`, [userId]);
            return result[0][0][0];
        } catch (error) {
            logger.error('Error in isValidUser:', error);
            return error;
        }
    }


    async executeProcedure(procedureName, params) {
        try {
            const result = await db.raw(`CALL ${procedureName}`, params);
            return result;
        } catch (error) {
            logger.error(`execution failed ${procedureName} SP`, error);
            return null;
        }
    }


    async fetchSingleResult(procedureName, params) {        
        const result = await this.executeProcedure(procedureName, params);
        return result && result[0][0][0] ? result[0][0][0] : false;
    }


    async fetchMultipleResults(procedureName, params) {
        const result = await this.executeProcedure(procedureName, params);
        return result && result[0][0] ? result[0][0] : [];
    }
}
export default BaseModel;