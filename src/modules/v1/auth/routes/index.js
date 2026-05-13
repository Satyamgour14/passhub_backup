import { Router } from "express";
import { loginValidator } from "!/auth/validators/loginValidator";
import { signupValidator } from "!/auth/validators/signupValidator";
import { forgotPasswordValidator } from "!/auth/validators/forgotPasswordValidator";
import { verifyOtpValidatior } from "!/auth/validators/verifyOtpValidatior";
import commonConstants from '~/constants/commonConstants';

// create object for auth controller routes
const auth = new Router();

// Import the container
const container = require('~/dependency'),
        authController = container.resolve("authController"),
        jwtVerifyToken = container.resolve("jwtVerifyToken"),
        checkApiHeaders = container.resolve("checkApiHeaders");

/*
 * create routes for customer normal login method in authController
 */
auth.post('/customer/login', checkApiHeaders, (req, res, next) => {
        req.body.user_type = commonConstants.USER_TYPE.CUSTOMER
        next();
}, loginValidator, (req, res) => { authController.login(req, res); });



/*
 * create routes for organizer normal login method in authController
 */
auth.post('/organizer/login', checkApiHeaders, (req, res, next) => {
        req.body.user_type = commonConstants.USER_TYPE.ORGANIZER;
        next();
}, loginValidator, (req, res) => { authController.login(req, res); });


/*
 * create route for customer normal signup method in authController
 */
auth.post('/customer/signUp', checkApiHeaders, (req, res, next) => {
        req.body.user_type = commonConstants.USER_TYPE.CUSTOMER;
        next();
}, signupValidator, (req, res) => { authController.normalSignup(req, res); });


/*
 * create route for organizer normal signup method in authController
 */
auth.post('/organizer/signUp', checkApiHeaders, (req, res, next) => {
        req.body.user_type = commonConstants.USER_TYPE.ORGANIZER;
        next();
}, signupValidator, (req, res) => { authController.normalSignup(req, res); });


/**
 * create route for forget password method in authController
 */
auth.post('/customer/forgotPassword', checkApiHeaders, (req, res, next) => {
        req.body.user_type = commonConstants.USER_TYPE.CUSTOMER;
        next();
}, forgotPasswordValidator, (req, res) => { authController.forgotPassword(req, res); });


/**
 * create route for forget password method in authController
*/
auth.post('/organizer/forgotPassword', checkApiHeaders, (req, res, next) => {
        req.body.user_type = commonConstants.USER_TYPE.ORGANIZER;
        next();
}, forgotPasswordValidator, (req, res) => { authController.forgotPassword(req, res); });

/**
 * create route for verify forget password method in authController
 */
auth.post('/customer/resetPassword', checkApiHeaders, (req, res, next) => {
        req.body.user_type = commonConstants.USER_TYPE.CUSTOMER;
        next();
}, verifyOtpValidatior, (req, res) => { authController.resetPassword(req, res); });


/**
 * create route for verify forget password method in authController
 */
auth.post('/organizer/resetPassword', checkApiHeaders, (req, res, next) => {
        req.body.user_type = commonConstants.USER_TYPE.ORGANIZER;
        next();
}, verifyOtpValidatior, (req, res) => { authController.resetPassword(req, res); });


/**
 * create routes for scanner normal login method in authController
 */
auth.post('/scanner/login', checkApiHeaders, (req, res, next) => {
        req.body.user_type = commonConstants.USER_TYPE.SCANNER;
        next();
}, loginValidator, (req, res) => { authController.login(req, res); });


/**
 * create route for forget password method in authController
 */
auth.post('/scanner/forgotPassword', checkApiHeaders, (req, res, next) => {
        req.body.user_type = commonConstants.USER_TYPE.SCANNER;
        next();
}, forgotPasswordValidator, (req, res) => { authController.forgotPassword(req, res); });


/**
 * create route for verify forget password method in authController
 */
auth.post('/scanner/resetPassword', checkApiHeaders, (req, res, next) => {
        req.body.user_type = commonConstants.USER_TYPE.SCANNER;
        next();
}, verifyOtpValidatior, (req, res) => { 
        authController.resetPassword(req, res); 
});


/**
 * create route for normal or social signup for scanner user
 */
auth.post('/scanner/signup', checkApiHeaders, (req, res, next) => {
        req.body.user_type = commonConstants.USER_TYPE.SCANNER;
        next();
}, signupValidator, (req, res) => { authController.normalSignup(req, res); });


/**
 *  get customer profile image without authentication
 */
auth.get("/customer/profile/:email", checkApiHeaders, (req, res, next) => {
        req.query.user_type = commonConstants.USER_TYPE.CUSTOMER;
        next(); // Continue to the controller
}, (req, res) => { authController.getProfileImg(req, res) });


/**
 * get organizer profile image without authentication
 */
auth.get("/organizer/profile/:email", checkApiHeaders, (req, res, next) => {
        req.query.user_type = commonConstants.USER_TYPE.ORGANIZER;
        next(); // Continue to the controller
}, (req, res) => { authController.getProfileImg(req, res) });


/**
 * get scanner profile img without authentication
 */
auth.get("/scanner/profile/:email", checkApiHeaders, (req, res, next) => {
        req.query.user_type = commonConstants.USER_TYPE.SCANNER;
        next(); // Continue to the controller
}, (req, res) => { authController.getProfileImg(req, res) });


auth.get("/refreshToken", checkApiHeaders,  (req, res) => { 
        authController.refreshToken(req, res) 
});

auth.post("/logout", checkApiHeaders, jwtVerifyToken, (req, res) => { 
        authController.logout(req, res) 
});

auth.get("/validateStaffSecretCode/:secret_code", checkApiHeaders, (req, res) => { 
        authController.validateStaffSecretCode(req, res) 
});

export { auth };