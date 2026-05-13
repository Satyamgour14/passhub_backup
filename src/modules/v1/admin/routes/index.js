import { Router } from "express";
import { loginValidator } from "../validators/loginValidator";
import { signupValidator } from "../validators/signupValidator";
import { addAdminUserValidator } from "../validators/addAdminUserValidator";
import { forgotPasswordValidator } from "../validators/forgotPasswordValidator";
import { resetPasswordValidator } from "../validators/resetPasswordValidator";
import { changePassValidator } from "../validators/changePassValidator";
import commonConstants from "~/constants/commonConstants";

// Import the container
const container = require('~/dependency'),
     adminAuthController = container.resolve("adminAuthController"),
     adminUserController = container.resolve("adminUserController"),
     adminController = container.resolve("adminController"),
     adminEventController = container.resolve("adminEventController"),
     adminOrganizerController = container.resolve("adminOrganizerController"),
     adminContentController = container.resolve("adminContentController"),
     adminCustomerController = container.resolve("adminCustomerController"),
     jwtVerifyToken = container.resolve("jwtVerifyToken"),
     Authorize = container.resolve("Authorize"),
     checkApiHeaders = container.resolve("checkApiHeaders");

// user role
const fundRelease = commonConstants.ADMIN_ROLE.RELEASE_FUND,
     fullAccess = commonConstants.ADMIN_ROLE.FULL_ACCESS;

// Create object for auth controller routes
const admin = new Router();

// Create routes for admin normal login method in authController
admin.post('/admin/login', checkApiHeaders, loginValidator, (req, res) => { adminAuthController.login(req, res); });

// Create routes for admin signup method in authController
admin.post('/admin/signup', checkApiHeaders, signupValidator, (req, res) => { adminAuthController.signup(req, res); });

// Create routes for admin logout method in authController
admin.get('/admin/logout', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fundRelease, fullAccess]), (req, res) => { adminAuthController.logout(req, res); });

// Create routes for getting dashboard page data in adminController
admin.get('/admin/statistics', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fundRelease, fullAccess]), (req, res) => { adminController.dashboard(req, res); });

// Create routes for adding new user management in adminUserController
admin.post('/admin/userManagement', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), addAdminUserValidator, (req, res) => { adminUserController.addAdminUser(req, res); });

// Create routes for get events list in adminEventController
admin.get('/admin/events', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fundRelease, fullAccess]), (req, res) => { adminEventController.getEvents(req, res); });

// Create route for event details in adminEventController
admin.get('/admin/events/:eventId', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fundRelease, fullAccess]), (req, res) => { adminEventController.eventDetails(req, res); });

// Create route for event delete in adminEventController
admin.delete('/admin/event/:eventId', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res) => { adminEventController.deleteEvent(req, res); });

// Create route for event fund released in adminEventController
admin.put('/admin/event/:eventId/releaseFund', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fundRelease, fullAccess]), (req, res) => { adminEventController.releaseEventFund(req, res); });

// Create route for get about us content page data for admin in contentController
admin.get('/admin/content/aboutUs/:app_type/:language', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res, next) => {
     req.params.page_type = commonConstants.STATIC_CONTENT.PAGE_NAME.ABOUTUS
     next();
}, (req, res) => { adminContentController.getAdminStaticPageContentData(req, res); });

// Create route for get terms and conditions content page data for admin in contentController
admin.get('/admin/content/termsAndConditions/:app_type/:language', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res, next) => {
     req.params.page_type = commonConstants.STATIC_CONTENT.PAGE_NAME.TERMSANDCONDITIONS;
     next();
}, (req, res) => { adminContentController.getAdminStaticPageContentData(req, res); });

// Create route for get privacy policy content page data for admin in contentController
admin.get('/admin/content/privacyPolicy/:app_type/:language', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res, next) => {
     req.params.page_type = commonConstants.STATIC_CONTENT.PAGE_NAME.PRIVACYPOLICY
     next();
}, (req, res) => { adminContentController.getAdminStaticPageContentData(req, res); });

// Create route for about us content page for admin in contentController
admin.post('/admin/content/aboutUs', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res, next) => {
     req.body.page_type = commonConstants.STATIC_CONTENT.PAGE_NAME.ABOUTUS
     next();
}, (req, res) => { adminContentController.updateStaticPageContentData(req, res); });

// Create route for terms and conditions content page for admin in contentController
admin.post('/admin/content/termsAndConditions', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res, next) => {
     req.body.page_type = commonConstants.STATIC_CONTENT.PAGE_NAME.TERMSANDCONDITIONS
     next();
}, (req, res) => { adminContentController.updateStaticPageContentData(req, res); });

// Create route for privacy policy content page for admin in contentController
admin.post('/admin/content/privacyPolicy', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res, next) => {
     req.body.page_type = commonConstants.STATIC_CONTENT.PAGE_NAME.PRIVACYPOLICY
     next();
}, (req, res) => { adminContentController.updateStaticPageContentData(req, res); });

// Create route for terms and conditions static content page for API in contentController
admin.get('/terms-and-conditions/:app_type/:language', (req, res, next) => {
     req.params.page_type = commonConstants.STATIC_CONTENT.PAGE_NAME.TERMSANDCONDITIONS
     next();
}, (req, res) => { adminContentController.getStaticPageContentData(req, res); });

// Create route for privacy policy static content page for API in contentController
admin.get('/privacy-policy/:app_type/:language', (req, res, next) => {
     req.params.page_type = commonConstants.STATIC_CONTENT.PAGE_NAME.PRIVACYPOLICY
     next();
}, (req, res) => { adminContentController.getStaticPageContentData(req, res); });

// Create route for about us static content page for API in contentController
admin.get('/about-us/:app_type/:language', (req, res, next) => {
     req.params.page_type = commonConstants.STATIC_CONTENT.PAGE_NAME.ABOUTUS
     next();
}, (req, res) => { adminContentController.getStaticPageContentData(req, res); });


admin.post('/admin/forgotPassword', checkApiHeaders, forgotPasswordValidator, (req, res) => {
     adminAuthController.forgotPassword(req, res);
});

admin.post('/admin/resetPassword', checkApiHeaders, resetPasswordValidator, (req, res) => {
     adminAuthController.resetPassword(req, res);
});

// Create route for admin organizer list in adminOrganizerController.
admin.get('/admin/organizers', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fundRelease, fullAccess]), (req, res) => {
     adminOrganizerController.getOrganizers(req, res);
});

// Create route for admin organizer details in adminOrganizerController.
admin.get('/admin/organizer/:organizerId', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fundRelease, fullAccess]), (req, res) => {
     adminOrganizerController.organizerDetails(req, res);
});

// Create route for admin customer list in adminCustomerController.
admin.get('/admin/customers', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res) => {
     adminCustomerController.getCustomers(req, res);
});

// Create route for admin organizer favourite list in adminOrganizerController.
admin.get('/admin/organizer/:organizerId/favourites', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res) => {
     adminOrganizerController.getUsersFavoritingOrganization(req, res);
});

// Create route for admin organizer transaction list in adminOrganizerController.
admin.get('/admin/organizer/:organizerId/transactions', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res) => {
     adminOrganizerController.getOrganizerTransactions(req, res);
});

// Create route for admin organizer staff list in adminOrganizerController.
admin.get('/admin/organizer/:organizerId/staff', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res) => {
     adminOrganizerController.getOrganizationsStaff(req, res);
});

// Create route for admin customer details in adminCustomerController.
admin.get('/admin/customer/:customerId', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res) => {
     adminCustomerController.customerDetails(req, res);
});

// Create route for admin customer events list in adminCustomerController.
admin.get('/admin/customer/:customerId/events', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res) => {
     adminCustomerController.getCustomerPurchasedEvents(req, res);
});

// Create route for admin customer favourites list in adminCustomerController.
admin.get('/admin/customer/:customerId/favoruites', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res) => {
     adminCustomerController.getCustomersFavourites(req, res);
});

// Create routes for admin user management list in adminUserController.
admin.get('/admin/userManagement', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res) => { adminUserController.getAdminUsers(req, res); });

// Create routes for admin organizer change active/inactive status in adminOrganizerController.
admin.put('/admin/organizer/:organizerId/changeActiveStatus', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res) => { adminOrganizerController.changeOrganizerStatus(req, res); });

// Create routes for admin customer change active/inactive status in adminCustomerController.
admin.put('/admin/customer/:customerId/changeActiveStatus', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res) => { adminCustomerController.changeCustomerStatus(req, res); });

// Create routes for admin to change user management role.
admin.put('/admin/userManagement/:adminId', checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fullAccess]), (req, res) => { adminUserController.changeAdminUserRole(req, res); });

admin.post("/admin/changePassword", checkApiHeaders, jwtVerifyToken, Authorize.authorizeAdmin([fundRelease, fullAccess]), changePassValidator, (req, res) => {
     adminController.changePassword(req, res);
});

export {
     admin
};