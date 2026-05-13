import { Router } from "express";
import commonConstants from '~/constants/commonConstants';

// create object for setting controller routes
const setting = new Router();

import { changePassValidator } from "../validators/changePassValidator";
import { suggestionValidator } from "../validators/suggestionValidator";
import { changeNotificationStatusValidator } from "../validators/notificationStatusValidator";
import { supportValidator } from "../validators/supportValidator";

// Import the container
const container = require('~/dependency'),
    settingsController = container.resolve("settingsController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken"),
    Authorize = container.resolve("Authorize");

// create route for change password.
setting.post("/setting/changePassword", checkApiHeaders, jwtVerifyToken, changePassValidator, (req, res) => { 
    settingsController.changePassword(req, res); 
});

// create route for suggest improvement.
setting.post("/support/suggestImprovement", checkApiHeaders, jwtVerifyToken, suggestionValidator, (req, res) => { 
    settingsController.suggestImprovement(req, res); 
});

// Create route for change notification status.
setting.put("/setting/notificationStatus", checkApiHeaders, jwtVerifyToken, changeNotificationStatusValidator, (req, res) => { 
    settingsController.changeNotificationStatus(req, res); 
});

// Create route for return constants data in settingsController.
setting.get("/constants", checkApiHeaders, (req, res) => { 
    settingsController.constantsData(req, res); 
});

// Create route to fetch currency list.
setting.get("/currency", checkApiHeaders, (req, res) => { 
    settingsController.getCurrencyList(req, res); 
});


// create route for support .
setting.post("/support", checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, supportValidator,(req, res) => { 
    settingsController.support(req, res); 
});

// Create route for change notification status.
setting.put("/setting/changeLanguage", checkApiHeaders, jwtVerifyToken, (req, res) => { 
    settingsController.changeLanguage(req, res); 
});

// Create route to fetch privacy-policy.
setting.get("/privacyPolicy", checkApiHeaders,  (req, res) => { 
    req.query.contentType = commonConstants.STATIC_CONTENT.PAGE_NAME.PRIVACYPOLICY;
    settingsController.getStaticContentUrl(req, res) 
});

// Create route to fetch terms & conditions.
setting.get("/termAndCondition", checkApiHeaders,  (req, res) => { 
    req.query.contentType = commonConstants.STATIC_CONTENT.PAGE_NAME.TERMSANDCONDITIONS;
    settingsController.getStaticContentUrl(req, res) 
});

// Create route to fetch about-us.
setting.get("/aboutUs", checkApiHeaders,  (req, res) => { 
    req.query.contentType = commonConstants.STATIC_CONTENT.PAGE_NAME.ABOUTUS;
    settingsController.getStaticContentUrl(req, res) 
});

export {
    setting
};