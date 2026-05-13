import BaseModel from '~/models/BaseModel';

class adminAuthModel extends BaseModel {

    constructor({ db }) {
        super();
        this.db = db;
    }

    /**
     * reset admin headers
     * @param {*} headersData 
     * @param {*} adminIdValue 
     * @returns 
     */
    async resetAdminHeaders(headersData, adminIdValue) {
        const { device_token, device_id, device_type } = headersData;
        const result = await this.executeProcedure('reset_admin_headers(?,?,?,?)', [device_token, device_id, device_type, adminIdValue]);
        return result && result[0].affectedRows > 0;
    }

    /**
     * check is email used
     * @param {*} emailValue 
     * @returns 
     */
    async checkAdminEmailExist(emailValue) {
        return await this.fetchSingleResult(`check_admin_email_exist(?)`, [emailValue]);
    }

    /**
     * update user header data
     * @param {*} headersData 
     * @returns 
     */
    async updateAdminHeaders(headersData) {
        const { device_id, device_token } = headersData;
        const result = await this.executeProcedure('update_admin_headers(?,?)', [device_id, device_token]);
        return result && result[0].affectedRows > 0;
    }

    /**
     * Fetch admin single record
     * @param {*} adminIdValue 
     * @returns 
     */
    async getAdminDetails(adminIdValue) {
        return await this.fetchSingleResult(`fetch_admin_details(?)`, [adminIdValue]);
    }

    async adminLogout(adminIdValue) {
        const result = await this.executeProcedure('admin_logout(?)', [adminIdValue]);
        return result && result[0].affectedRows > 0;
    }

    async getSocialAdminData(whereSocialKeys) {
        const { social_key, social_type } = whereSocialKeys;
        return await this.fetchSingleResult('fetch_social_admin_data(?,?)', [social_key, social_type]);
    }

    async validateNCheckUnusedAdminUniqueRID(uniqueRecordIdValue) {
        return await this.fetchSingleResult('validate_n_check_unused_admin_uniqueRID(?)', [uniqueRecordIdValue]);
    }

    async signupAdmin(insertAdminData) {
        const { fullname, email, password, profile_img_relative_path, admin_type, device_token, device_id, device_type } = insertAdminData;
        await this.executeProcedure('signup_admin(?,?,?,?,?,?,?,?,@return_id)',
            [admin_type, device_id, device_token, device_type, email, fullname, password, profile_img_relative_path]
        );

        const result = await this.db.select(this.db.raw('@return_id as return_id'))
        return result[0].return_id || false;
    }

    async mapSubAdminId(adminIdValue, uniqueRecordIdValue) {
        const result = await this.executeProcedure('map_sub_admin_id(?,?)', [adminIdValue, uniqueRecordIdValue]);
        return result && result[0].affectedRows > 0;
    }

    async createSocialAdmin(socialData) {
        const { admin_id, social_key, social_email, social_type, created_on } = socialData;
        await this.executeProcedure('create_social_admin(?,?,?,?,?,@return_id)',
            [admin_id, created_on, social_email, social_key, social_type]
        );
        const result = await this.db.select(this.db.raw('@return_id as return_id'))
        return result[0].return_id || false;
    }

    async saveForgotPasswordCode(email, code) {
        const result = await this.executeProcedure('save_forgot_password_code(?,?)', [email, code]);
        return result && result[0].affectedRows > 0;
    }

    async updatePassword(updateObj) {
        const { password, forgotPasswordCode, whereEmail } = updateObj;
        const result = await this.executeProcedure('update_admin_password(?,?,?)', [password, forgotPasswordCode, whereEmail]);
        return result && result[0].affectedRows > 0;
    }
}

module.exports = adminAuthModel;