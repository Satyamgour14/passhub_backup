import { Router } from "express";
import { feedbackValidator } from "../validators/feedbackValidator";

// create object for customer events controller routes
const customerEvent = new Router();

// Import the container
const container = require('~/dependency'),
    eventController = container.resolve("eventController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    Authorize = container.resolve("Authorize"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// create routes for customer events details in customerEventController.
customerEvent.get('/events/:event_id', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, (req, res) => { 
    eventController.customerEventDetails(req, res); 
});

// Create routes for fetch event tickets for booking in customerController.
customerEvent.get('/events/:event_id/tickets', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, (req, res) => { 
    eventController.eventsTickets(req, res); 
});

// Create routes for event home list in customerController.
customerEvent.get('/home', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, (req, res) => { 
    eventController.home(req, res); 
});

// create rout to save event feedbacks
customerEvent.post('/events/:event_id/feedbacks', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, feedbackValidator, (req, res) => {
    eventController.eventFeedbacks(req, res);
});

export {
    customerEvent
};