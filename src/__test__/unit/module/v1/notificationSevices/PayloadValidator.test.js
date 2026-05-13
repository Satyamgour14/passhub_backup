const { validatePayload } = require('~/services/notification/PayloadValidator'); // Adjust the path accordingly
const { getNotificationDefinition } = require('../../../../../services/notification/NotificationStore');

// Mock `getNotificationDefinition`
jest.mock('../../../../../services/notification/NotificationStore', () => ({
    getNotificationDefinition: jest.fn()
}));

describe('validatePayload', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should return false if notification definition is not found', async () => {
        getNotificationDefinition.mockResolvedValueOnce(null);

        const result = await validatePayload('templateName', 'v1', { key: 'value' });
        expect(getNotificationDefinition).toHaveBeenCalledWith('templateName');
        expect(result).toBe(false);
    });

    it('should return false if the specified version is not found', async () => {
        getNotificationDefinition.mockResolvedValueOnce({
            v2: { payload: { key: 'value' } }
        });

        const result = await validatePayload('templateName', 'v1', { key: 'value' });
        expect(getNotificationDefinition).toHaveBeenCalledWith('templateName');
        expect(result).toBe(false);
    });

    it('should return false if required payload keys are missing', async () => {
        getNotificationDefinition.mockResolvedValueOnce({
            v1: { payload: { requiredKey: 'string' } }
        });

        const result = await validatePayload('templateName', 'v1', { otherKey: 'value' });
        expect(getNotificationDefinition).toHaveBeenCalledWith('templateName');
        expect(result).toBe(false);
    });

    it('should return true if payload contains all required keys', async () => {
        getNotificationDefinition.mockResolvedValueOnce({
            v1: { payload: { requiredKey: 'string' } }
        });

        const result = await validatePayload('templateName', 'v1', { requiredKey: 'value' });
        expect(getNotificationDefinition).toHaveBeenCalledWith('templateName');
        expect(result).toBe(true);
    });

    it('should return false and log error if an exception is thrown', async () => {
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
        getNotificationDefinition.mockRejectedValueOnce(new Error('Error fetching definition'));

        const result = await validatePayload('templateName', 'v1', { key: 'value' });
        expect(getNotificationDefinition).toHaveBeenCalledWith('templateName');
        expect(consoleErrorSpy).toHaveBeenCalledWith(
            'Payload validation failed: Error fetching definition'
        );
        expect(result).toBe(false);
        consoleErrorSpy.mockRestore();
    });
});
