const fs = require('fs').promises;
const path = require('path');
import logger from "~/utils/logger";
const NodeCache = require('node-cache');

// In-memory cache for notification definitions
const cache = new NodeCache({ stdTTL: 300, checkperiod: 120 });

const notificationDir = path.join(__dirname, '../../notification_templates');

async function getNotificationDefinition(templateName) {
    let cachedDefinition = cache.get(templateName);
    if (cachedDefinition) {
        return cachedDefinition;
    }

    const filePath = path.join(notificationDir, `${templateName}.json`);
    try {
        const definition = JSON.parse(await fs.readFile(filePath, 'utf8'));
        cache.set(templateName, definition); // Cache the definition
        return definition;
    } catch (err) {
        logger.error(`Notification definition for ${templateName} not found.`);
        throw new Error(`Notification definition for ${templateName} not found.`);
    }
}

module.exports = { getNotificationDefinition };
