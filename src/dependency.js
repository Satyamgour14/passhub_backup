require('dotenv').config();
const { createContainer, asClass, asValue, asFunction } = require('awilix');

const container = createContainer();
const jwtVerifyToken = require("~/middlewares/jwtVerifyToken");

container.register({
  environment: asValue(process.env.NODE_ENV)
});

// auth module related classes
container.register({
  authController: asClass(require('!/auth/controllers/authController')).singleton(),
  authService: asClass(require('!/auth/services/authService')).singleton(),
  authModel: asClass(require('!/auth/models/AuthModel')).singleton()
});

// customer module related classes
container.register({
  customerController: asClass(require('!/customer/controllers/customerController')).singleton(),
  customerService: asClass(require('!/customer/services/customerService')).singleton(),
  customerModel: asClass(require('!/customer/models/CustomerModel')).singleton()
});

// customer card module related classes
container.register({
  cardController: asClass(require('!/customerCards/controllers/cardController')).singleton(),
  cardService: asClass(require('!/customerCards/services/cardService')).singleton(),
  cardModel: asClass(require('!/customerCards/models/CardModel')).singleton()
});

// customer events module related classes
container.register({
  eventController: asClass(require('!/event/controllers/customerEventController')).singleton(),
  customerEventService: asClass(require('!/event/services/customerEventService')).singleton(),
  CustomerEventModel: asClass(require('!/event/models/CustomerEventModel')).singleton()
});

// organizer events module related classes
container.register({
  organizerEventController: asClass(require('!/event/controllers/organizerEventController')).singleton(),
  organizerEventService: asClass(require('!/event/services/organizerEventService')).singleton(),
  OrganizerEventModel: asClass(require('!/event/models/OrganizerEventModel')).singleton()
});

// organizer module related classes
container.register({
  organzerController: asClass(require('!/organizer/controllers/organizerController')).singleton(),
  organizerService: asClass(require('!/organizer/services/organizerService')).singleton(),
  organizerModel: asClass(require('!/organizer/models/OrganizerModel')).singleton()
});

// search module related classes
container.register({
  searchController: asClass(require('!/search/controllers/searchController')).singleton(),
  searchService: asClass(require('!/search/services/searchService')).singleton(),
  SearchModel: asClass(require('!/search/models/SearchModel')).singleton()
});

// admin module related classes
container.register({
  adminAuthController: asClass(require('!/admin/controllers/adminAuthController')).singleton(),
  adminAuthService: asClass(require('!/admin/services/adminAuthService')).singleton(),
  adminAuthModel: asClass(require('!/admin/models/adminAuthModel')).singleton(),
});

container.register({
  adminUserController: asClass(require('!/admin/controllers/adminUserController')).singleton(),
  adminUserService: asClass(require('!/admin/services/adminUserService')).singleton(),
  adminUserModel: asClass(require('!/admin/models/adminUserModel')).singleton()
});

container.register({
  adminController: asClass(require('!/admin/controllers/adminController')).singleton(),
  adminService: asClass(require('!/admin/services/adminService')).singleton(),
  adminModel: asClass(require('!/admin/models/adminModel')).singleton()
});

container.register({
  profileController: asClass(require('!/profile/controllers/profileController')).singleton(),
  profileService: asClass(require('!/profile/services/profileService')).singleton(),
  ProfileModel: asClass(require('!/profile/models/ProfileModel')).singleton()
});


container.register({
  staffController: asClass(require('!/organizerStaff/controllers/staffController')).singleton(),
  staffService: asClass(require('!/organizerStaff/services/staffService')).singleton(),
  staffModel: asClass(require('!/organizerStaff/models/staffModel')).singleton()
});

container.register({
  settingsController: asClass(require('!/settings/controllers/settingsController')).singleton(),
  settingsService: asClass(require('!/settings/services/settingsService')).singleton(),
  settingsModel: asClass(require('!/settings/models/settingsModel')).singleton()
});

// customer ticket booking module related classes
container.register({
  adminEventController: asClass(require('!/admin/controllers/adminEventController')).singleton(),
  adminEventService: asClass(require('!/admin/services/adminEventService')).singleton(),
  adminEventModel: asClass(require('!/admin/models/adminEventModel')).singleton()
});

container.register({
  adminContentController: asClass(require('!/admin/controllers/adminContentController')).singleton(),
  adminContentService: asClass(require('!/admin/services/adminContentService')).singleton(),
  adminContentModel: asClass(require('!/admin/models/adminContentModel')).singleton()
});

container.register({
  customerBookingController: asClass(require('!/customer_booking/controllers/customerBookingController')).singleton(),
  customerBookingService: asClass(require('!/customer_booking/services/customerBookingService')).singleton(),
  CustomerBookingModel: asClass(require('!/customer_booking/models/CustomerBookingModel')).singleton()
});

container.register({
  scannerController: asClass(require('!/scanner/controllers/scannerController')).singleton(),
  scannerService: asClass(require('!/scanner/services/scannerService')).singleton(),
  scannerModel: asClass(require('!/scanner/models/ScannerModel')).singleton()
});


// customer tickets module related classes
container.register({
  customerTicketsController: asClass(require('!/customerTickets/controllers/customerTicketsController')).singleton(),
  customerTicketsService: asClass(require('!/customerTickets/services/customerTicketsService')).singleton(),
  customerTicketsModel: asClass(require('!/customerTickets/models/customerTicketsModel')).singleton()
});

container.register({
  adminOrganizerController: asClass(require('!/admin/controllers/adminOrganizerController')).singleton(),
  adminOrganizerService: asClass(require('!/admin/services/adminOrganizerService')).singleton(),
  adminOrganizerModel: asClass(require('!/admin/models/adminOrganizerModel')).singleton()
});

container.register({
  adminCustomerController: asClass(require('!/admin/controllers/adminCustomerController')).singleton(),
  adminCustomerService: asClass(require('!/admin/services/adminCustomerService')).singleton(),
  adminCustomerModel: asClass(require('!/admin/models/adminCustomerModel')).singleton()
});


container.register({
  cronJobsController: asClass(require('!/cronJobs/controllers/cronJobsController')).singleton(),
  cronJobsService: asClass(require('!/cronJobs/services/cronJobsService')).singleton(),
  cronJobsModel: asClass(require('!/cronJobs/models/cronJobsModel')).singleton()
})

// notification module related classes
container.register({
  notificationController: asClass(require('!/notification/controllers/notificationController')).singleton(),
  notificationService: asClass(require('!/notification/services/notificationService')).singleton(),
  notificationModel: asClass(require('!/notification/models/notificationModel')).singleton(),
});

// global files
container.register({
  db: asValue(require("~/config/knexfile")),
  DateTimeUtil: asClass(require('~/utils/DateTimeUtil')).singleton(),
  passwordHash: asValue(require("~/utils/passwordHash").default),
  logger: asValue(require("~/utils/logger").default),
  checkApiHeaders: asValue(require("~/middlewares/checkApiHeaders")),

  jwtVerifyToken: asFunction((cradle) => {
    const jwtInstance = new jwtVerifyToken(cradle);
    return jwtInstance.verifyToken.bind(jwtInstance);
  }).singleton(),


  Authorize: asClass(require("~/middlewares/Authorize")).singleton(),
  JwtAuthSecurity: asClass(require('~/libraries/JwtAuthSecurity')).singleton(),
  Email: asClass(require('~/libraries/Email')).singleton(),
  StripeLib: asClass(require('~/libraries/StripeLib')).singleton(),
  AzureBlobStorage: asClass(require('~/libraries/AzureBlobStorage')).singleton(),
  AzureKeyVault: asClass(require('~/libraries/AzureKeyVault')).singleton(),
  commonHelpers: asClass(require("~/helpers/commonHelpers")).singleton(),
  ChapaLib: asClass(require('~/libraries/ChapaLib')).singleton(),
  paymentService: asClass(require('~/services/paymentService')).singleton(),
  taxService: asClass(require('~/services/taxService')).singleton(),
  serviceFeeProvider: asClass(require('~/services/serviceFeeProvider')).singleton(),
  SegmentService: asClass(require('~/services/SegmentService')).singleton(),
  SegmentModel: asClass(require('~/models/SegmentModel')).singleton(),
  NotificationLib: asClass(require('~/libraries/NotificationLib')).singleton(),
  NotificationClient: asClass(require('~/services/notification/NotificationClient')).singleton(),
  NotificationGateway: asClass(require('~/services/notification/NotificationGateway')).singleton(),
  NotificationQueueProcessor: asClass(require('~/services/notification/NotificationQueueProcessor')).singleton(),
  NotificationResultStore: asClass(require('~/services/notification/NotificationResultStore')).singleton()
});

// response handler file
container.register({
  responseHandler: asClass(require('~/middlewares/responseHandler')).singleton()
});

// Make the container available for other parts of your application
module.exports = container;