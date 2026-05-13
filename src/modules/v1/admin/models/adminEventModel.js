import BaseModel from '~/models/BaseModel';

class adminEventModel extends BaseModel {

    async getEvents(eventStatusValue, searchValue = "", startDateValue = "", endDataValue = "", fundReleaseValue = "", organizerIdValue = "", pastOrUpcommingValue = "", startValue = 0, limitValue = 10, currentDateValue, orderByColumn, order) {
        return await this.fetchMultipleResults('get_all_event_list(?,?,?,?,?,?,?,?,?,?,?,?)', [eventStatusValue, searchValue, startDateValue, endDataValue, fundReleaseValue, organizerIdValue, pastOrUpcommingValue, startValue, limitValue, currentDateValue, orderByColumn, order]);
    }

    async getEventDetails(eventIdValue) {

        const result = await this.executeProcedure('get_event_details(?)', [eventIdValue]);

        return !result[0][0][0]
            ? false
            : {
                'eventDetails': result[0][0][0],
                'tickets': result[0][1]
            }
    }

    async setEventDelete(eventIdValue, adminIdValue, deletedAtValue) {
        const result = await this.executeProcedure('set_event_delete(?,?,?)', [eventIdValue, adminIdValue, deletedAtValue]);
        return result && result[0].affectedRows > 0;
    }

    async setEventFundRelease(eventIdValue) {
        const result = await this.executeProcedure('set_event_fund_release(?)', [eventIdValue]);
        return result && result[0].affectedRows > 0;
    }
}

module.exports = adminEventModel;