import BaseModel from '~/models/BaseModel';

class SegmentModel extends BaseModel {

    async createSegment(segmentName, addedDateTime) {
        const result = await this.executeProcedure(`createSegment(?,?)`, [segmentName, addedDateTime]);
        return result[0].affectedRows ? true : false;
    }

    async assignOrUnassignSegment(segmentName, userId, actionType, appType) {
        const result = await this.executeProcedure(`assignOrUnassignSegment(?,?,?,?)`, [segmentName, userId, actionType, appType]);
        return result[0].affectedRows ? true : false;
    }
    
    async fetchUserSegments(userId, appType) {
        return await this.fetchMultipleResults(`fetchUserSegments(?,?)`, [userId, appType]);
    }

}


module.exports = SegmentModel;