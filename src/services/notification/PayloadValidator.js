const { getNotificationDefinition } = require("./NotificationStore");

async function validatePayload(templateName, version, payload) {
    try {
        const notificationDefinition = await getNotificationDefinition(templateName);

        if (!notificationDefinition) {
            return false;
        }

        if (!notificationDefinition[version]) {
            return false;
        }

        const requiredPayloadKeys = notificationDefinition[version].payload;

        // Check if all required keys are in the payload
        const keysMatch = Object.keys(requiredPayloadKeys).every(key => key in payload);

        return keysMatch;
    } catch (error) {
        console.error(`Payload validation failed: ${error.message}`);
        return false;
    }
}

module.exports = { validatePayload };