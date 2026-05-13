import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
import notificationConstants from "~/constants/notificationConstants";
const { getNotificationDefinition } = require('~/services/notification/NotificationStore');
const { renderTemplate } = require('~/services/notification/TemplateRenderer');

class notificationService {

    constructor({ logger, commonHelpers, NotificationResultStore, SegmentModel, notificationModel }) {
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.NotificationResultStore = NotificationResultStore;
        this.SegmentModel = SegmentModel;
        this.notificationModel = notificationModel;
    }

    /**
     * fetch notification list
     * @param {*} userData 
     * @param {*} reqQuery 
     * @returns 
     */
    async fetchNotificationList(userData, reqQuery, reqHeaders) {
        try {
            const limit = commonConstants.EVENT.LIMIT;
            let notificationLang = reqHeaders["language"];

            const userSegments = await this.SegmentModel.fetchUserSegments(userData.user_id, userData.app_type);
            const segments = userSegments.map(item => item.segment);
            
            let notificationList = [];
            if (segments.length > 0) {
                const readNotificationData = await this.notificationModel.fetchNotificationReadStatus(userData.user_id);
                
                var readedNotificationsRowKeys = [];
                if(readNotificationData.notificationReadStatus){
                    const notificationReadStatus = JSON.parse(readNotificationData.notificationReadStatus);
                    readedNotificationsRowKeys = notificationReadStatus.map(Object.keys).flat()
                }
            
                const notificationData = await this.NotificationResultStore.fetchNotifications(segments, userData.user_id, limit, reqQuery.fetchType, reqQuery.rowKey ?? null, reqQuery.continuationToken ?? null);

                if (notificationData.notifications.length > 0) {
                    
                    for (let notification of notificationData.notifications) {
                        let readStatus = notificationConstants.NOTIFICATION_STATUS.UNREAD;
                        if(readedNotificationsRowKeys.includes(notification.rowKey)){
                            readStatus = notificationConstants.NOTIFICATION_STATUS.READ;
                        }
    
                        const notificationDefinition = await getNotificationDefinition(notification.templateName);
                        if (!notificationLang) notificationLang = commonConstants.ALLOWED_LANGUAGES[0];
                        const templateVersionData = notificationDefinition[notification.version];
                        const notificationTemplate = templateVersionData.templates[notificationLang];
    
                        let payload = JSON.parse(notification.payload);
                        const pushBody = renderTemplate(notificationTemplate.push.body, payload);
                        notificationList.push({
                            rowKey: notification.rowKey,
                            notificationImageUrl: payload.notificationImageUrl ?? null,
                            referenceId: payload?.additionalData?.referenceId ?? null,
                            clickAction: payload?.additionalData?.clickAction ?? null,
                            description: pushBody,
                            segment: notification.segments,
                            readStatus: readStatus,
                            createdAt: notification.timestamp
                        });
                    }
                }
            }
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { 'notificationList': notificationList })

        } catch (error) {
            this.logger.error('error in fetchNotificationList', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
    * update notification read status
    * @param {} userData 
    * @param {} requestBody 
    * @returns 
    */
    async updateNotificationReadStatus(userData, requestBody) {
        const { rowKey, createdAt } = requestBody;

        // fetch from users_segments notificationReadStatus JSON where match: userId
        const readNotificationData = await this.notificationModel.fetchNotificationReadStatus(userData.user_id);
        
        let notificationReadStatusCurrent = readNotificationData.notificationReadStatus === null ? [] : JSON.parse(readNotificationData.notificationReadStatus);
        
        let filteredData = [];
        if (notificationReadStatusCurrent.length > 0) {
            const compareDates = (date) => {
                const now = new Date();
                const targetDate = new Date(date);
                const diffInMilliseconds = now - targetDate;
                const diffInDays = diffInMilliseconds / (1000 * 60 * 60 * 24);
                return diffInDays <= process.env.NOTIFICATION_DELETE_AFTER_DAYS;
            };

            filteredData = notificationReadStatusCurrent.filter(obj => {
                const datetimeValue = Object.values(obj)[0];
                return compareDates(datetimeValue);
            });
        }
        
        const newReadStatus = { [rowKey]: createdAt };
        filteredData.push(newReadStatus)
        const notificationReadStatusNew = JSON.stringify(filteredData);
        
        // update new notification
        const updateStatus = await this.notificationModel.updateNotificationReadStatus(notificationReadStatusNew, userData.user_id);
        if (updateStatus) {
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
        } else {
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

}

module.exports = notificationService;