import path from "path";
import { LocalStorage } from "node-localstorage";
let localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    successResponse = JSON.parse(localStorage.getItem('responseObjects')).successResponse;

// import the dependency
const container = require('~/dependency'),
    cronJobsController = container.resolve("cronJobsController"),
    cronJobsService = container.resolve("cronJobsService"),
    responseHandler = container.resolve("responseHandler");

jest.mock('../../../../../modules/v1/cronJobs/services/cronJobsService');
jest.mock('../../../../../middlewares/responseHandler');

const req = {}, res = {};

// unit test cases for cronJobsControllers service. 
describe('unit test cases for cronJobsControllers methods', () => {
    it('handle success response from cronJobsService.deleteAllPendingTickets method', async () => {
        await cronJobsService.deleteAllPendingTickets.mockResolvedValue(successResponse);
        await cronJobsController.deleteAllPendingTickets(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });

    it('handle success response from cronJobsService.deleteNotifications method', async () => {
        await cronJobsService.deleteNotifications.mockResolvedValue(successResponse);
        await cronJobsController.deleteNotifications(req, res);
        expect(responseHandler.handleServiceResponse).toHaveBeenCalledWith(req, res, successResponse);
    });
});