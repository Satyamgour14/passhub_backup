import BaseModel from '~/models/BaseModel';

class adminCustomerModel extends BaseModel {

   /**
     * Create query for admin customer list.
     * @param {*} searchValue
     * @param {*} limitvalue 
     * @param {*} offsetValue 
     * @param {*} orderByColumn 
     * @param {*} sortOrder 
     * @returns 
     */
    async getCustomers(searchValue, limitvalue, offsetValue, orderByColumn, sortOrder) {
        return await this.fetchMultipleResults('get_all_customer_list(?,?,?,?,?)', [searchValue, limitvalue, offsetValue, orderByColumn, sortOrder]);
    }

    /**
     * Create query for customer details.
     * @param {*} customerIdValue 
     * @returns 
     */
    async getCustomerDetails(customerIdValue) {
        return await this.fetchSingleResult('get_customer_details(?)', [customerIdValue]);
    }

    /**
     * Create query for customer events list.
     * @param {*} customerId 
     * @param {*} limitvalue 
     * @param {*} offsetValue 
     * @returns 
     */
    async getCustomerPurchasedEvents(customerId, limitvalue, offsetValue = 0) {
        return await this.fetchMultipleResults('get_customer_events(?,?,?)', [customerId, limitvalue, offsetValue]);
    }

    /**
     * Create query for customer favourite list or count. 
     * @param {*} customerId 
     * @param {*} limitvalue 
     * @param {*} offsetValue 
     * @returns 
     */
    async getCustomersFavourites(customerId, limitvalue, offsetValue = 0) {
        return await this.fetchMultipleResults('get_customer_favourites(?,?,?)', [customerId, limitvalue, offsetValue]);
    }

    async getCustomerCurrentStatus(customerIdValue) {
        return await this.fetchSingleResult('fetch_user_current_status(?)', [customerIdValue]);
    }

    async setCustomerActiveStatus(customerIdValue, statusValue, updatedAtValue) {
        return await this.executeProcedure('set_customer_active_status(?,?,?)', [customerIdValue, statusValue, updatedAtValue]);
    }

}

module.exports = adminCustomerModel;