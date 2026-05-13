
const fs = require('fs').promises;
const path = require('path');
const NodeCache = require('node-cache');
const { getNotificationDefinition } = require('~/services/notification/NotificationStore');
const logger = require('~/utils/logger');

// Mocks
jest.mock('fs', () => ({
    promises: {
        readFile: jest.fn()
    }
}));

jest.mock('node-cache', () => {
    return jest.fn().mockImplementation(() => ({
        get: jest.fn(),
        set: jest.fn()
    }));
});

jest.mock('../../../../../utils/logger', () => ({
    error: jest.fn()
}));

describe('getNotificationDefinition', () => {
    const templateName = 'fav-org-new-event';
    const notificationDir = path.join(__dirname, '../../../../../notification_templates');
    const filePath = path.join(notificationDir, `${templateName}.json`);
    
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should read file and cache the definition if not cached', async () => {
        const definition = { templateName: 'Notification', content: 'Notification to our service!' };
        fs.readFile.mockResolvedValueOnce(JSON.stringify(definition));
        
        NodeCache.mockImplementationOnce(() => ({
            get: jest.fn().mockReturnValue(undefined),
            set: jest.fn()
        }));

        const result = await getNotificationDefinition(templateName);
        expect(fs.readFile).toHaveBeenCalledWith(filePath, 'utf8');
        expect(result).toEqual(definition);
    });

    it('should log an error and throw if the file cannot be read', async () => {
        fs.readFile.mockRejectedValueOnce(new Error('File not found'));

        await expect(getNotificationDefinition(templateName)).rejects.toThrow(
            `Notification definition for ${templateName} not found.`
        );

        expect(logger.error).toHaveBeenCalledWith(
            `Notification definition for ${templateName} not found.`
        );
    });
});
