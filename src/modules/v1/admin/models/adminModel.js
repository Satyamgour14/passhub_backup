import BaseModel from '~/models/BaseModel';

class adminModel extends BaseModel {

    async getDashboardMatrix() {
        return await this.fetchMultipleResults('getPlatformMatrix()', []);
    }

    async getPassword(adminIdValue) {
        return await this.fetchSingleResult('get_admin_password(?)', [adminIdValue]);
    }

    async setPassword(adminIdValue, passwordValue) {
        const result = await this.executeProcedure('set_admin_password(?,?)', [adminIdValue, passwordValue]);
        return result[0].affectedRows > 0;
    }
}

module.exports = adminModel;