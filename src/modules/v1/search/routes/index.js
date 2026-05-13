import { Router } from "express";
import { searchEventValidator } from "../validators/searchEventValidator";
import { searchOrganizerValidator } from "../validators/searchOrganizerValidator";

// create object for search controller routes.
const search = new Router();

// Import the container
const container = require('~/dependency'),
    searchController = container.resolve("searchController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    Authorize = container.resolve("Authorize"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create route for search organizers in searchControllers.
search.get('/search/organizers', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, searchOrganizerValidator, (req, res) => { 
    searchController.searchOrganizer(req, res); 
});

// Create route for search events in searchControllers.
search.get('/search/events', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, searchEventValidator, (req, res) => { 
    searchController.searchEvents(req, res); 
});

export {
    search
};