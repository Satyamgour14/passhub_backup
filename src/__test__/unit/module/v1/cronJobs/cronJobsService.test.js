import path from "path";
import { LocalStorage } from "node-localstorage";
import responseCodeConstant from '~/constants/responseCodeConstant';

// import the dependency
const container = require('~/dependency'),
    cronJobsService = container.resolve("cronJobsService"),
    cronJobsModel = container.resolve("cronJobsModel"),
    commonHelpers = container.resolve("commonHelpers"),
    DateTimeUtil = container.resolve("DateTimeUtil"),
    NotificationResultStore = container.resolve("NotificationResultStore");

let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse,
    internalServerError = JSON.parse(localStorage.getItem('responseObjects')).internalServerError;

// Mock dependencies
jest.mock('../../../../../modules/v1/cronJobs/models/cronJobsModel');
jest.mock('../../../../../helpers/commonHelpers');
jest.mock('../../../../../utils/DateTimeUtil');
jest.mock('../../../../../services/notification/NotificationResultStore');

// unit test cases for deleteAllPendingTickets methods. 
describe('unit test cases for cronJobsService/deleteAllPendingTickets methods', () => {
    it('handle success response when pending tickets deleted successfully', async () => {
        DateTimeUtil.getCurrentDateTime.mockResolvedValue("2025-01-29 11:45:00");
        cronJobsModel.deleteAllPendingTickets.mockResolvedValue(true);
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        const result = await cronJobsService.deleteAllPendingTickets();
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(responseCodeConstant.SUCCESS);
    });

    it('handle internal server error response when an unexpected error occurs', async () => {
        DateTimeUtil.getCurrentDateTime.mockResolvedValue("2025-01-29 11:45:00");
        cronJobsModel.deleteAllPendingTickets.mockRejectedValue(new Error('internal server error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await cronJobsService.deleteAllPendingTickets();
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(responseCodeConstant.INTERNAL_ERROR);
    });
});


// unit test cases for deleteNotifications methods. 
describe('unit test cases for cronJobsService/deleteNotifications methods', () => {
    it('handle success response when notification deleted successfully', async () => {
        NotificationResultStore.deleteNotifications.mockResolvedValue(true)
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);
        const result = await cronJobsService.deleteNotifications();
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(responseCodeConstant.SUCCESS);
    });

    it('handle internal server error response when an unexpected error occurs', async () => {
        NotificationResultStore.deleteNotifications.mockRejectedValue(new Error('internal server error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);
        const result = await cronJobsService.deleteNotifications();
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(responseCodeConstant.INTERNAL_ERROR);
    });
});


// unit test cases for updateDashboardAggregationsMatrix methods. 
describe('unit test cases for cronJobsService/updateDashboardAggregationsMatrix methods', () => {
    it('handle success response when dashboard aggregation matrix updated successfully', async () => {
        DateTimeUtil.getCurrentDate.mockResolvedValue('2025-02-28');
        cronJobsModel.getDashboardOrganizerCount.mockResolvedValue(1);
        cronJobsModel.getDashboardCustomerCount.mockResolvedValue(2);
        cronJobsModel.getDashboardEventCount.mockResolvedValue(2);
        cronJobsModel.upsertDashboardAggregatedMatrixAndUpdateAggregationId.mockResolvedValue(true);
        commonHelpers.prepareResponse.mockResolvedValue(successResponse);

        const result = await cronJobsService.updateDashboardAggregationsMatrix();
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(responseCodeConstant.SUCCESS);
    });

    it('handle internal server error', async () => {
        DateTimeUtil.getCurrentDate.mockResolvedValue('2025-02-28');
        cronJobsModel.getDashboardOrganizerCount.mockRejectedValue(new Error('internal server error'));
        cronJobsModel.getDashboardCustomerCount.mockRejectedValue(new Error('internal server error'));
        cronJobsModel.getDashboardEventCount.mockRejectedValue(new Error('internal server error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError);

        const result = await cronJobsService.updateDashboardAggregationsMatrix();
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(responseCodeConstant.INTERNAL_ERROR);
    })
});


// unit test cases for updateEventsAggregationsMatrix methods. 
describe('unit test cases for cronJobsService/updateEventsAggregationsMatrix methods', () => {
    it('handle success response when no event found for aggregation', async () => {
        DateTimeUtil.getCurrentDate.mockResolvedValue('2025-02-28');
        cronJobsModel.getEventsAggregationMatrixData.mockResolvedValue([]);
        commonHelpers.prepareResponse.mockResolvedValue(successResponse)
        const result = await cronJobsService.updateEventsAggregationsMatrix();
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(responseCodeConstant.SUCCESS);
    });

    it('handle success response when no event found for aggregation matrix updated successfully', async () => {
        DateTimeUtil.getCurrentDate.mockResolvedValue('2025-02-28');
        cronJobsModel.getEventsAggregationMatrixData.mockResolvedValue([
            { event_id: 1, ticket_id: 1, total_sold: 2, sold_amount: 500 },
            { event_id: 1, ticket_id: 2, total_sold: 1, sold_amount: 100 },
            { event_id: 5, ticket_id: 9, total_sold: 0, sold_amount: 0 }
        ]);
        cronJobsModel.upsertEventAggregationAndUpdateAggregationId.mockResolvedValue(true);
        commonHelpers.prepareResponse.mockResolvedValue(successResponse)

        const result = await cronJobsService.updateEventsAggregationsMatrix();
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(responseCodeConstant.SUCCESS);
    });

    it('handle internal server error response', async () => {
        DateTimeUtil.getCurrentDate.mockResolvedValue('2025-02-28');
        cronJobsModel.getEventsAggregationMatrixData.mockRejectedValue(new Error('internal server error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError)
        const result = await cronJobsService.updateEventsAggregationsMatrix();
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(responseCodeConstant.INTERNAL_ERROR);
    });
});


// unit test cases for updateOrganizationsAggregationsMatrix methods. 
describe('unit test cases for cronJobsService/updateOrganizationsAggregationsMatrix methods', () => {
    it('handle success response when no organization found for aggregation', async () => {
        DateTimeUtil.getCurrentDate.mockResolvedValue('2025-02-28');
        cronJobsService.getAggregatedData = jest.fn().mockResolvedValue([])
        
        commonHelpers.prepareResponse.mockResolvedValue(successResponse)
        const result = await cronJobsService.updateOrganizationsAggregationsMatrix();
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(responseCodeConstant.SUCCESS);
    });

    it('handle success response organization aggregation matrix upated successfully', async () => {
        DateTimeUtil.getCurrentDate.mockResolvedValue('2025-02-28');
        cronJobsService.getAggregatedData = jest.fn().mockResolvedValue([
            { organizationId: 1, events_count: 1, favorite_count: 2, usd_amount: 20, birr_amount: 0 },
            { organizationId: 2, events_count: 2, favorite_count: 0, usd_amount: 600, birr_amount: 200 },
            { organizationId: 3, events_count: 0, favorite_count: 0, usd_amount: 0, birr_amount: 0 }
        ]);

        cronJobsModel.upsertOrganizationAggregatedMatrixAndUpdateAggregationId.mockResolvedValue(true);
        commonHelpers.prepareResponse.mockResolvedValue(successResponse)

        const result = await cronJobsService.updateOrganizationsAggregationsMatrix();
        expect(result.status_code).toBe(200);
        expect(result.code).toBe(responseCodeConstant.SUCCESS);
    });

    it('handle internal server error response', async () => {
        DateTimeUtil.getCurrentDate.mockResolvedValue('2025-02-28');
        cronJobsService.getAggregatedData = jest.fn().mockRejectedValue(new Error('internal server error'));
        commonHelpers.prepareResponse.mockResolvedValue(internalServerError)
        const result = await cronJobsService.updateOrganizationsAggregationsMatrix();
        expect(result.status_code).toBe(500);
        expect(result.code).toBe(responseCodeConstant.INTERNAL_ERROR);
    });
});