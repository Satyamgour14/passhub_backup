import { Router } from "express";
import validateCronRoutes from "~/middlewares/validateCronRoutes";


const container = require('~/dependency'),
    cronJobsController = container.resolve("cronJobsController"),
    checkApiHeaders = container.resolve("checkApiHeaders");


const cronJobs = new Router();


// create route to delete pending tickets
cronJobs.delete("/event/tickets/deleteAllPendingTickets", checkApiHeaders, validateCronRoutes, (req, res) => { 
    cronJobsController.deleteAllPendingTickets(req, res);
}); 

// Create routes to delete notifications using cron
cronJobs.delete('/notifications', checkApiHeaders, validateCronRoutes, (req, res) => {
    cronJobsController.deleteNotifications(req, res);
});

export {
    cronJobs
};