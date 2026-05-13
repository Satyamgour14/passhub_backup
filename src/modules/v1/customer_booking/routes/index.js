import { Router } from "express";
import { addTicketValidator } from "../validators/addTicketValidator";
import { createIntentValidator } from "../validators/createIntentValidator";
import { confirmBookingValidator } from "../validators/confirmBookingValidator";
import { sellTicketsValidator } from "../validators/sellTicketsValidator";
import { getPaymentBreakdown } from "../validators/getPaymentBreakdown";



// create object for customer controller routes.
const customerBooking = new Router();

// Import the container
const container = require('~/dependency'),
    customerBookingController = container.resolve("customerBookingController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken"),
    Authorize = container.resolve("Authorize");


// Create routes for tickets booking.  
customerBooking.post('/bookings/customer/tickets', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, addTicketValidator, (req, res) => { 
    customerBookingController.addTickets(req, res); 
});


// Create routes for delete customers pending ticket bookings
customerBooking.delete('/bookings/customer/tickets/:bookingId', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, (req, res) => { 
    customerBookingController.deletePendingTicket(req, res); 
})


// Create Routes for create intent
customerBooking.post('/bookings/initiatePayment', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, createIntentValidator, (req, res) => { 
    customerBookingController.createPaymentIntent(req, res); 
})


// Create routes for confirm payment and booking
customerBooking.post('/bookings', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, confirmBookingValidator, (req, res) => { 
    customerBookingController.confirmPaymentAndBooking(req, res); 
})



// Create routes for sell tickets for scanner
customerBooking.post('/scanner/sellTickets', checkApiHeaders, jwtVerifyToken, Authorize.authorizeScanner, sellTicketsValidator, (req, res) => { 
    customerBookingController.sellTickets(req, res); 
})



// Create routes for verify transaction on chapa
customerBooking.get('/bookings/verifyChapaTransaction/:trx_ref', (req, res) => { 
    customerBookingController.verifyTransaction(req, res); 
});

// Create routes for chapa return url
customerBooking.get('/bookings/chapaPaymentSuccess', (req, res) => {
    console.log("chapa payment success");
    res.end();
});

// Create routes to fetch payment breakdown
customerBooking.get('/bookings/paymentBreakdown', checkApiHeaders, jwtVerifyToken, getPaymentBreakdown, (req, res) => { 
    customerBookingController.getPaymentBreakdown(req, res); 
});

export {
    customerBooking
};