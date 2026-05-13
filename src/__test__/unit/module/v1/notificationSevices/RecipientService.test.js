import { resolveRecipients } from '../../../../../services/notification/RecipientService';
const container = require('~/dependency'),
    notificationModel = container.resolve("notificationModel");

jest.mock('../../../../../modules/v1/notification/models/notificationModel');
jest.mock('../../../../../utils/logger');

describe('resolveRecipients', () => {
    const segments = ['fav-org-2'];
    const targetAppTypes = ['CUSTOMER'];

    it('should resolve recipients correctly', async () => {
        const expectedResult = [{ recipientId: 1, name: 'John Doe' }];

        notificationModel.fetchMultipleResults.mockResolvedValue(expectedResult);
        const result = await resolveRecipients(segments, targetAppTypes);

        expect(notificationModel.fetchMultipleResults).toHaveBeenCalledWith(
            `fetchRecipients(?,?)`,
            ['fav-org-2', '1']
        );
        expect(result).toEqual(expectedResult);
    });


    it('should handle errors and throw correctly', async () => {
        notificationModel.fetchMultipleResults.mockRejectedValue(new Error('DB error'));
        await expect(resolveRecipients(segments, targetAppTypes)).rejects.toThrowError();
    });
    
});