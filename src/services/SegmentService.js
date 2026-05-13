
class SegmentService {

    constructor({SegmentModel, DateTimeUtil, logger}){
        this.SegmentModel = SegmentModel;
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
    }

    async createSegment(segmentName){
        try {
            const currentTime = this.DateTimeUtil.getCurrentDateTime();
            return await this.SegmentModel.createSegment(segmentName, currentTime);
        } catch (error) {
            this.logger.error('Error in createSegment:', error)
            return false
        }
    }


    async assignOrUnassignSegment(segmentName, userId, actionType, appType){
        try {
            return await this.SegmentModel.assignOrUnassignSegment(segmentName, userId, actionType, appType);
        } catch (error) {
            this.logger.error('Error in assignOrUnassignSegment:', error)
            return false
        }
    }
}

module.exports = SegmentService;