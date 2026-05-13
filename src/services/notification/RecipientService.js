import commonConstants from '~/constants/commonConstants';

var notificationModelObj;
var logger;

async function initialize(){
    if (!notificationModelObj) {   
        const container = require('~/dependency');
        notificationModelObj = container.resolve("notificationModel");
        logger = container.resolve("logger");
    }
}

async function resolveRecipients(segments, targetAppTypes) {
    try {
        await initialize();        
        const commaSepratedSegments = segments.join(",");

        // map target app types to user types
        const commaSepratedAppType = targetAppTypes
            .map(appType => commonConstants.USER_TYPE[appType])
            .join(",");

        return await notificationModelObj.fetchMultipleResults(`fetchRecipients(?,?)`, [commaSepratedSegments, commaSepratedAppType]);

    } catch (error) {
        logger.error(`Error in resolveRecipients error: ${error}`);
        throw new Error(`Error in resolveRecipients error: ${error}`);
    }
}


module.exports = { resolveRecipients };
