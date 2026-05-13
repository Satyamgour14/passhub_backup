import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";
import commonConstants from "~/constants/commonConstants";
import responseCodeConstant from "~/constants/responseCodeConstant";

const localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader'));

const container = require('~/dependency'),
    azureKeyVault = container.resolve("AzureKeyVault");

describe('corn jobs module test cases', () => {
    test('test endpoint /event/tickets/deleteAllPendingTickets when any header missing or entered wrong', async () => {
        const response = await request(app).delete('/v1/event/tickets/deleteAllPendingTickets').set({}),
            resBody = response.body;
        expect(resBody.code).toBe(responseCodeConstant.MISSING_HEADERS);
        expect(resBody).toHaveProperty('errors');
    });

    test('test endpoint /event/tickets/deleteAllPendingTickets when cron secret key not exist', async () => {
        const response = await request(app).delete('/v1/event/tickets/deleteAllPendingTickets').set(apiHeader).query({}),
            resBody = response.body;
        expect(resBody.code).toBe(responseCodeConstant.INVALID_CRON_SECRET_KEY);
    });

    test('should delete all pending tickets when cron route runs successfully', async () => {
        const cronSecretKey = await azureKeyVault.getKeyVaultValue(commonConstants.CRON_SECRET_KEY);
        const response = await request(app).delete('/v1/event/tickets/deleteAllPendingTickets').set(apiHeader).query({ cronSecretKey });
        const resBody = response.body;
        expect(resBody.code).toBe(responseCodeConstant.SUCCESS);
    });

    test('test endpoint /notifications when any header missing or entered wrong', async () => {
        const response = await request(app).delete('/v1/notifications').set({}),
            resBody = response.body;
        expect(resBody.code).toBe(responseCodeConstant.MISSING_HEADERS);
        expect(resBody).toHaveProperty('errors');
    });

    test('test endpoint /notifications when cron secret key not exist', async () => {
        const response = await request(app).delete('/v1/notifications').set(apiHeader).query({}),
            resBody = response.body;
        expect(resBody.code).toBe(responseCodeConstant.INVALID_CRON_SECRET_KEY);
    });

    test('should delete all pending tickets when cron route runs successfully', async () => {
        const cronSecretKey = await azureKeyVault.getKeyVaultValue(commonConstants.CRON_SECRET_KEY);
        const response = await request(app).delete('/v1/notifications').set(apiHeader).query({ cronSecretKey });
        const resBody = response.body;
        expect(resBody.code).toBe(responseCodeConstant.SUCCESS);
    });


});