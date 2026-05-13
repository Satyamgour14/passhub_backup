import BaseModel from '~/models/BaseModel';

class adminContentModel extends BaseModel {

    /**
     * Create query for fetch content data.
     * @param {*} condition 
     * @returns 
     */
    async getContentData(condition) {
        const { page_type, app_type, language } = condition;
        return await this.fetchSingleResult('fetch_content_data(?,?,?)', [page_type, app_type, language]);
    }

    /**
     * Create query for update content data.
     * @param {*} content 
     * @returns 
     */
    async setContentPage(content) {
        const { page_content, page_type, admin_id, app_type, language, currentDateTime } = content;
        const result = await this.executeProcedure('set_content_page(?,?,?,?,?,?)', [page_content, page_type, admin_id, app_type, language, currentDateTime]);
        return result && result[0].affectedRows > 0;
    }

    /**
     * Create query for create content data.
     * @param {*} content 
     * @returns 
     */
    async saveContentPage(content) {
        const { page_content, page_type, admin_id, app_type, language, currentDateTime } = content;
        const result = await this.executeProcedure('save_content_page(?,?,?,?,?,?)', [page_content, page_type, admin_id, app_type, language, currentDateTime]);
        return result && result[0].affectedRows > 0;
    }
}

module.exports = adminContentModel;