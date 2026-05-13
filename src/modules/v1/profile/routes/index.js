import { Router } from "express";
import commonConstants from "~/constants/commonConstants";
import { updateCustomerLocationValidator } from "../validators/updateCustomerLocationValidator";
import { linkAccountValidator } from "../validators/linkAccountValidator";
import { customerEditProfileValidator } from "../validators/customerEditProfileValidator";
import { organizerEditProfileValidator } from "../validators/organizerEditProfileValidator";

const container = require('~/dependency'),
    profileController = container.resolve("profileController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken"),
    Authorize = container.resolve("Authorize");

const profile = new Router();

// edit customer profile
profile.put("/customer/profile", checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, customerEditProfileValidator, (req, res) => {
    req.body.user_type = commonConstants.USER_TYPE.CUSTOMER;
    profileController.updateProfile(req, res);
});

// edit organizer profile
profile.put("/organizer/profile", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, organizerEditProfileValidator, (req, res) => {
    req.body.user_type = commonConstants.USER_TYPE.ORGANIZER;
    profileController.updateProfile(req, res);
});

// Create route for customer profile location in profileControllers. 
profile.put("/customer/profile/location", checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, updateCustomerLocationValidator, (req, res) => {
    profileController.setCustomerLocation(req, res);
});

// get organizer profile details
profile.get("/organizer/profile", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, (req, res) => {
    profileController.getOrganizerDetails(req, res);
});

// Create route for fetch customer profile in profileControllers. 
profile.get("/customer/profile", checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, (req, res) => {
    profileController.getCustomerProfile(req, res);
});

// Create route for fetch scanner profile in profileControllers. 
profile.get("/scanner/profile", checkApiHeaders, jwtVerifyToken, Authorize.authorizeScanner, (req, res) => {
    profileController.getScannerProfile(req, res);
});

// Create route for link any social account by organizer
profile.post("/organizer/profile/linkAccount", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, linkAccountValidator, (req, res) => {
    profileController.connectSocialAccount(req, res);
});

// Create route for link any social account by customer
profile.post("/customer/profile/linkAccount", checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, linkAccountValidator, (req, res) => {
    profileController.connectSocialAccount(req, res);
});

// Create route for delete customer account.
profile.delete("/customer/deleteAccount", checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, (req, res) => {
    profileController.deleteUserAccount(req, res);
});

// Create route for delete organizer account.
profile.delete("/organizer/deleteAccount", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, (req, res) => {
    profileController.deleteUserAccount(req, res);
});

// create route to fetch customer activities counts
profile.get("/customer/activitiesCount", checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, (req, res) => {
    req.query.user_type = commonConstants.USER_TYPE.CUSTOMER;
    profileController.getUserActivityCount(req, res);
});

// create route to fetch organizer activities counts
profile.get("/organizer/activitiesCount", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, (req, res) => {
    req.query.user_type = commonConstants.USER_TYPE.ORGANIZER;
    profileController.getUserActivityCount(req, res);
});

// Create route to fetch organizer's link accounts
profile.get("/organizer/linkedAccount", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, (req, res) => {
    profileController.fetchLinkedSocialAccounts(req, res);
});

// Create route to fetch customer's link accounts
profile.get("/customer/linkedAccount", checkApiHeaders, jwtVerifyToken, Authorize.authorizeCustomer, (req, res) => {
    profileController.fetchLinkedSocialAccounts(req, res);
});

export {
    profile
};