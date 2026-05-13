import { Router } from "express";
import { addDeleteCardValidator } from "../validators/addDeleteCardValidator";

// create object for customer cards controller routes.
const card = new Router();

// Import the container
const container = require('~/dependency'),
    cardController = container.resolve("cardController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    Authorize = container.resolve("Authorize"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create route for add customer card in cardControllers.
card.post('/cards/customer', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, addDeleteCardValidator, (req, res) => { 
    cardController.addCustomerCards(req, res); 
});

// Create route for customer card list in cardControllers.
card.get('/cards/customer', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, (req, res) => { 
    cardController.customerCardsList(req, res); 
});

// Create route for delete customer card in cardControllers.
card.delete('/cards/customer/:card_id', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, (req, res) => { 
    cardController.deleteCustomerCards(req, res); 
});

// Create route for update customer card in cardControllers.
card.put('/cards/customer/:card_id', checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, addDeleteCardValidator, (req, res) => { 
    cardController.updateCustomerCards(req, res); 
});

export {
    card
};