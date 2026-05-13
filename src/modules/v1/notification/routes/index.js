import { Router } from "express";
import { notificationReadValidator } from "../validators/notificationReadValidator";

// create object for notification controller routes.
const notification = new Router();

// Import the container
const container = require('~/dependency'),
    notificationController = container.resolve("notificationController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes to fetch customer notification list.  
notification.get('/notifications', checkApiHeaders, jwtVerifyToken, (req, res) => { 
    notificationController.fetchNotificationList(req, res); 
});

// Create routes to update notification read status.  
notification.put('/notifications/read', checkApiHeaders, jwtVerifyToken, notificationReadValidator, (req, res) => { 
    notificationController.updateNotificationReadStatus(req, res); 
});

export {
    notification
};