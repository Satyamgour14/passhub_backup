import { Router } from "express";
import { ticketListValidator } from "../validators/ticketListValidator"; // ticket list validation file import
import { shareTicketValidator } from "../validators/shareTicketValidator"; // ticket list validation file import


// create object for customer tickets controller routes.
const customerTickets = new Router();

// Import the container
    const container = require('~/dependency'),
    customerTicketsController = container.resolve("customerTicketsController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    Authorize = container.resolve("Authorize"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");


// create routes for ticket list  
customerTickets.get('/tickets', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, ticketListValidator,(req, res) => { 
    customerTicketsController.getCustomerTicketList(req, res); 
});

// create routes for customer ticket details 
customerTickets.get('/tickets/:bookingId', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, (req, res) => { 
    customerTicketsController.getCustomerTicketDetails(req, res); 
});

// create routes for customer ticket share 
customerTickets.post('/tickets/share', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, shareTicketValidator, (req, res) => { 
    customerTicketsController.shareTicket(req, res); 
});

export {
    customerTickets
};