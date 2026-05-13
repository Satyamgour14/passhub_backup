import BaseModel from "~/models/BaseModel";

class settingsModel extends BaseModel {
    constructor({ db }) {
        super();
        this.db = db;
    }

    // get user password.
    async getPassword(userIdValue) {
        return await this.fetchSingleResult('get_password(?)', [userIdValue]);
    }

    // update user password.
    async setPassword(userIdValue, passwordValue) {
        const result = await this.executeProcedure('set_password(?,?)', [userIdValue, passwordValue]);
        return result[0].affectedRows > 0;
    }

    // save user's suggestions.
    async saveSuggestions(userIdValue, descriptionValue) {
        await this.executeProcedure('save_suggestions(?,?,@return_id)', [userIdValue, descriptionValue])
        const result = await this.db.select(this.db.raw('@return_id as return_id'));
        return result[0].return_id;
    }

    // change notification status
    async setNotificationStatus(userIdValue, notificationStatusValue) {
        const result = await this.executeProcedure('set_notification_status(?,?)', [userIdValue, notificationStatusValue]);
        return result[0].affectedRows > 0;
    }

    // get all the allowed currency list 
    async getCurrencyList() {
        return await this.fetchMultipleResults('get_currency_list()');
    }

    // insert support
    async saveSupport(userIdValue, titleValue, descriptionValue) {
        await this.executeProcedure('save_support(?,?,?,@return_id)', [userIdValue, titleValue, descriptionValue]);
        const result = await this.db.select(this.db.raw('@return_id as return_id'));
        return result[0].return_id;
    }


    async changeLanguage(updateObj) {
        const { userId, language } = updateObj;
        const result = await this.executeProcedure('change_language(?,?)', [userId, language]);
        return result[0].affectedRows > 0;
        
    }
}

module.exports = settingsModel;