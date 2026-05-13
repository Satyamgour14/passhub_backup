import BaseModel from '~/models/BaseModel';

class adminUserModel extends BaseModel {

    constructor({ db }) {
        super();
        this.db = db;
    }

    async checkEmailExistInUserManagement(emailValue) {
        return await this.fetchSingleResult(`check_email_exist_in_user_management(?)`, [emailValue]);
    }

    async updateInvitedAdminUser(updateObj) {
        const { name, role, email } = updateObj;
        const result = await this.executeProcedure(`update_invited_user_management(?,?,?)`, [name, role, email]);
        return result && result[0].affectedRows > 0;
    }

    async insertInvitedAdminUser(insertObj) {
        const { unique_record_id, name, email, role, created_by } = insertObj;
        await this.executeProcedure('insert_invited_user_management(?,?,?,?,?,@return_id)',
            [created_by, email, name, role, unique_record_id]);

        const result = await this.db.select(this.db.raw('@return_id as return_id'))
        return result[0].return_id;
    }

    async deleteInvitedAdminUser(insertedId) {
        const result = await this.executeProcedure('delete_invited_user_management(?)', [insertedId]);
        return result && result[0].affectedRows > 0;
    }

    /**
     * Create query for user management list or count.
     * @param {*} searchValue 
     * @param {*} roleValue 
     * @param {*} limitValue 
     * @param {*} offsetValue 
     * @returns 
     */
    async getAdminUsers(searchValue = "", roleValue = 0, limitValue, offsetValue = 0) {
        return this.fetchMultipleResults('get_all_usermanagements(?,?,?,?)', [searchValue, roleValue, limitValue, offsetValue])
    }

    async validateUserManagement(userManagementId) {
        return await this.fetchSingleResult('validate_user_management(?)', [userManagementId]);
    }

    async setUserManagementRole(userManagementId, roleValue) {
        return await this.fetchMultipleResults('set_user_management_role(?,?)', [userManagementId, roleValue]);
    }


    async adminLogout(subAdminId) {
        return await this.executeProcedure('admin_logout(?)', [subAdminId]);
    }
}
module.exports = adminUserModel;