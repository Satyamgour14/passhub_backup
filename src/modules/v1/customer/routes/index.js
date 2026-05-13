import { Router } from "express";
import { changeFavouriteStatusValidators } from "../validators/changeFavouriteStatusValidators";
import commonConstants from "~/constants/commonConstants";

// create object for customer controller routes.
const customer = new Router();

// Import the container
const container = require('~/dependency'),
    customerController = container.resolve("customerController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    Authorize = container.resolve("Authorize"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");


// Create routes for change favourite status of events/organizers in customerController.  
customer.put('/customerFavourites', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, changeFavouriteStatusValidators, (req, res) => { 
    customerController.changeFavouriteStatus(req, res); 
});

// Create routes for events favourite list in customerController.
customer.get('/customer/favourite/events', checkApiHeaders, (req, res, next) => {
    req.query.object_type = commonConstants.EVENT.OBJECT_TYPE.EVENT;
    next();
}, jwtVerifyToken, Authorize.authorizeCustomer, (req, res) => { customerController.eventsOrganizersFavouriteList(req, res); });

// Create routes for organizers favourite list in customerController.
customer.get('/customer/favourite/organizers', checkApiHeaders, (req, res, next) => {
    req.query.object_type = commonConstants.EVENT.OBJECT_TYPE.ORGANIZER;
    next();
}, jwtVerifyToken, Authorize.authorizeCustomer, (req, res) => { customerController.eventsOrganizersFavouriteList(req, res); });

export {
    customer
};