/**
 * Notification Constants
 *
 * @package                
 * @subpackage             Notification Constants
 * @category               Constants
 * @ShortDescription       This is responsible for notification constants
 */

const notificationConstants = {
    NOTIFICATION_TYPES: {
        FAV_ORG_NEW_EVENT: {
            NAME: "When favorite organizer will create new event",
            TEMPLATE_NAME: "fav-org-new-event",
            ID: "ff445520-c951-43ba-4980-24f6f6a03ea4"
        }
    },
    FETCH_TYPE: {
        OLDER: 0,
        NEWER: 1
    },
    NOTIFICATION_STATUS: {
        ENABLE: 1,
        DISABLE: 0,
        READ: 1,
        UNREAD: 0
    },
    NOTIFICATION_QUEUE_NAME: "notification-queue",
    NOTIFICATION_DEAD_LETTER_QUEUE_NAME: "notification-dead-letter-queue",
    AZURE_DATA_TABLES: {
        NOTIFICATION_RESULTS: "NotificationResults"
    },
    NOTIFICATION_VERSIONS: {
        VERSION_ONE: "v1"
    },
    MESSAGE_VISIBILITY_TIMEOUT_IN_SECONDS: 120
};
export default notificationConstants;
