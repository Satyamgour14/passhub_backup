import cron from 'node-cron';

const container = require('~/dependency'),
cronJobsService = container.resolve("cronJobsService"),
DateTimeUtil = container.resolve("DateTimeUtil");

function cronRun() {
    
    // At every 1 minutes.
    cron.schedule('*/1 * * * *', async function () {
        console.log(`cron run at: ${DateTimeUtil.getCurrentDateTime()}`);
        // deleting that ticket whose holding time exceed allowd holding time
        await cronJobsService.deleteAllPendingTickets();
    });

    // running a task at every 30 minute
    cron.schedule('*/30 * * * *', async function () {
        console.log(`delete notification cron run at: ${DateTimeUtil.getCurrentDateTime()}`);
        // delete that notification which is older than 14 days
        await cronJobsService.deleteNotifications();
    });

    // running a task at every 30 minute
    cron.schedule('*/30 * * * *', async function () {
        console.log(`update aggrigated matrix at: ${DateTimeUtil.getCurrentDateTime()}`);

        await Promise.all([
            // update dashboard statistics
            cronJobsService.updateDashboardAggregationsMatrix(),
            // update event aggrigated matrix
            cronJobsService.updateEventsAggregationsMatrix(),
            // update organization aggrigated matrix
            cronJobsService.updateOrganizationsAggregationsMatrix()
        ]);
    });

}

module.exports = {
    cronRun
}
