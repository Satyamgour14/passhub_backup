import { Router } from "express";

// Import the container
const container = require('~/dependency'),
    organzerController = container.resolve("organzerController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    Authorize = container.resolve("Authorize"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// create object for organizer controller routes.
const organizer = new Router();

// Create routes for organizer details in organzerController.
organizer.get('/organizers/:organizer_id', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, (req, res) => { 
    organzerController.organizerDetails(req, res); 
});

export {
    organizer
};