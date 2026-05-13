import BaseModel from '~/models/BaseModel';

class adminOrganizerModel extends BaseModel {

    async getOrganizers(searchValue, limitValue, offsetValue, orderByColumn, sortOrder) {
        return await this.fetchMultipleResults('admin_get_all_organizers_list(?,?,?,?,?)', [searchValue, limitValue, offsetValue, orderByColumn, sortOrder]);
    }

    async getOrganizerDetails(organizerIdValue) {
        return await this.fetchSingleResult('admin_get_organizer_details(?)', [organizerIdValue]);
    }

    async getUsersFavoritingOrganization(organizerIdValue, limitValue, offsetValue = 0) {
        return await this.fetchMultipleResults('get_organizer_favourites(?,?,?)', [organizerIdValue, limitValue, offsetValue]);
    }

    async getOrganizerTransactions(organizerIdValue, limitValue, offsetValue = 0) {
        return await this.fetchMultipleResults('get_organizer_transactions(?,?,?)', [organizerIdValue, limitValue, offsetValue]);
    }

    async getOrganizationsStaff(organizerIdValue, limitValue, offsetValue = 0) {
        return await this.fetchMultipleResults('get_organizer_staff(?,?,?)', [organizerIdValue, limitValue, offsetValue]);
    }

    async getOrganizerCurrentStatus(organizerIdValue) {
        return await this.fetchSingleResult('fetch_user_current_status(?)', [organizerIdValue]);
    }

    async validateIsEventsRunning(organizationIdValue, currentDateValue) {
        return await this.fetchMultipleResults('validate_is_events_running(?,?)', [organizationIdValue, currentDateValue]);
    }

    async checkPendingFundRelease(organizationIdValue) {
        return await this.fetchMultipleResults('check_pending_fund_release(?)', [organizationIdValue]);
    }

    async setOrganizerActiveStatus(organizerIdValue, statusValue, updatedAtValue) {
        const result = await this.executeProcedure('set_organizer_active_status(?,?,?)', [organizerIdValue, statusValue, updatedAtValue]);
        return result && result[0].affectedRows > 0;
    }

}

module.exports = adminOrganizerModel;