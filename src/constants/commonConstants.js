/**
 * Common Constants
 *
 * @package                
 * @subpackage             Common Constants
 * @category               Constants
 * @ShortDescription       This is responsible for common constants
 */

const commonConstants = {
    STORAGE_PATH: "./uploads/",
    DB_DATE_FORMAT: "YYYY-MM-DD HH:mm:ss", // Used in dateTime library
    EMAIL_TEMPLATE_URL: process.env.EMAIL_TEMPLATES || "./src/emails/", // Dynamic email templates path
    PASSWORD_SALT_ROUNDS: 10, // Ensure secure handling
    SIGNUP_TYPE: {
        NORMAL: 1,
        SOCIAL: 2,
    },
    USER_TYPE: {
        CUSTOMER: 1,
        ORGANIZER: 2,
        SCANNER: 3,
    },
    STATUS: {
        INACTIVE: 0,
        ACTIVE: 1,
        DELETED: 1,
        NOT_DELETED: 0
    },
    DEVICE_TYPE: {
        ANDROID: 1,
        IOS: 2,
        WEBSITE: 3,
    },
    IMAGE: {
        MAX_SIZE: 10485760, // 10MB
        EXTENSIONS: [".jpg", ".jpeg", ".gif", ".png", ".eps", ".raw", ".bmp", ".tiff", ".webp", ".blob"],
        COMPRESS_SIZE: 75,
        OBJECT_NAMES: ["user_image", "gallery_img", "cover_image", "profile_image"]
    },
    UPLOAD: {
        MAX_LIMIT: 5,
    },
    TICKET: {
        TITLE: {
            MIN_LENGTH: 2,
            MAX_LENGTH: 30,
        },
        DESCRIPTION: {
            MIN_LENGTH: 2,
            MAX_LENGTH: 250,
        },
        MIN_PRICE: 0,
        MIN_QUANTITY: 0,
        PER_PERSON: 0,
        BOOKING_STATUS_PENDING: 0,
        BOOKING_STATUS_COMPLETED: 1,
        STATUS: {
            AVAILABLE: 1,
            NOT_AVAILABLE: 0
        },
        IS_SHARE: {
            YES: 1,
            NO: 0
        },
        QR_OBJECT_KEY_NAME: "ticketId",
        MAX_PURCHASE_LIMIT:25

    },
    EVENT: {
        STATUS: {
            DRAFT: 0,
            PUBLISHED: 1,
        },
        TYPE: {
            UPCOMING: 1,
            PAST: 2,
            PAID: 1,
            FREE: 0,
            LIVE: 3
        },
        DISTANCE: 50, // Default distance for customer event list
        OBJECT_TYPE: {
            EVENT: 1,
            ORGANIZER: 2,
        },
        LIMIT: 10,
        ORGANIZERS: {
            DEFAULT_LIMIT: 4,
            MIN_LIMIT: 0,
            MAX_LIMIT: 50,
        },
        TRENDING: {
            POPULAR: 1,
            NEW: 2,
            NEW_ORGANIZER: 3,
        },
        DISPLAY: {
            NEARBY: 1,
            BASED_ON_BOOKING: 2,
            ORGANIZERS_EVENT: 3
        },
        MIN_TICKETS: 1,
        MIN_COVER_IMAGES_UPLOAD: 1
    },
    SOCIAL_TYPE: {
        GOOGLE: 1,
        FACEBOOK: 2,
        APPLE: 3
    },
    STAFF_ROLE: {
        SCANNER: 1,
        EVENT_MANAGER: 2,
        ORGANIZER: 3,
    },
    FETCH_TYPE: {
        COUNT: 1,
        LIST: 0,
    },
    HEX: 'hex',
    ADMIN_TYPE: {
        ADMIN: 1,
        SUB_ADMIN: 2
    },
    ENCRYPTION: {
        ALGORITHM: 'aes-256-cbc',
        SECRET_KEY: 'encryption-secret-key'
    },
    STRIPE: {
        PUBLISHABLE_KEY: 'stripe-publishable-key',
        SECRET_KEY: 'stripe-secret-key',
        MAX_PAYMENT_AMOUNT: 'stripe-max-payment-amount'
    },
    JWT_SECRET_KEY: 'jwt-secret-key',
    API_KEY: 'api-key',
    EMAIL_SENDER_ADDRESS: 'azure-email-sender-address',
    CRYPTO_SECRET_KEY: 'crypto-secret-key',
    ADMIN_PASSWORD_TEST: 'admin-password',
    KEY_VAULTS_NAME: {
        BLOB_ACCOUNT_NAME: 'blob-account-name',
        BLOB_ACCOUNT_KEY: 'blob-account-key',
        BLOB_URL: 'blob-url',
    },
    STAFF_INVITATION_STATUS: {
        RETURN_ENCRYPT_DATA: 1,
        SEND_MAIL: 2
    },
    PAYMENT_METHOD: {
        SELF: 0,
        STRIPE: 1,
        CHAPA: 2
    },
    CHAPA:{
        MAX_PAYMENT_AMOUNT: 'chapa-max-payment-amount',
        SECRET_KEY: 'chapa-secret-key'
    },
    PAYMENT_STATUS_SUCCEEDED: 'succeeded',
    CURRENCY_USD: "USD",
    CURRENCY_ETB: "ETB",
    TRANSACTION_TYPE: {
        TICKET_BOOKING: 1,
        SELL_TICKET: 2
    },
    PAYMENT_STATUS: {
        SUCCESS: 1,
        FAILED: 2
    },
    STATIC_CONTENT: {
        PAGE_NAME: {
            ABOUTUS: "about_us",
            PRIVACYPOLICY: "privacy_policy",
            TERMSANDCONDITIONS: "term_and_condition"
        }
    },
    ONE_DAY_IN_MILLISECONDS: 86400000, // 24 * 60 * 60 * 1000
    ADMIN_ROLE: {
        RELEASE_FUND: 1,
        FULL_ACCESS: 2
    },
    DEFAULT_USER_EMAIL_POSTFIX: '@passhub.org',
    ACTION_TYPE: {
        ADD_TICKET: 1,
        EDIT_TICKET: 2
    },


    SUPPORT: {
        TITLE: {
            MIN_LENGTH: 2,
            MAX_LENGTH: 50,
        },
        DESCRIPTION: {
            MIN_LENGTH: 2,
            MAX_LENGTH: 500,
        },
    },

    ADMIN_ACTIVITY: {
        OBJECT_TYPE: {
            ORGANIZER: "organizer",
            CUSTOMER: "customer",
            EVENT: "event",
            USER_MANAGEMENT: "user_management",
        },
        ACTION_TYPE: {
            ACTIVE: 1,
            INACTIVE:0,
            ACTIVE_ORGANIZER: "active_organizer",
            INACTIVE_ORGANIZER: "inactive_organizer",
            ACTIVE_CUSTOMER: "active_customer",
            INACTIVE_CUSTOMER: "inactive_customer",
            DELETE_EVENT: "delete_event",
            EVENT_FUND_RELEASED: "fund_released_event"
        },
        CHANGE_ROLE: {
            FUND_RELEASE_SUB_ADMIN: "change_role_to_fund_release",
            FULL_ACCESS_SUB_ADMIN: "change_role_to_full_access",
        }
    },
    FAVOURITE: {
        OBJECT_TYPE: {
            EVENT: 1,
            ORGANIZER: 2,
        }
    },
    CUSTOMER_ACTION: {
        FAVOURITE:1,
        UNFAVOURITE:0
    },
    ENDPOINTS_WHERE_DEVICE_INFO_REQUIRED: ['login', 'signup', 'refreshtoken'],
    ENDPOINTS_WHERE_LANGUAGE_REQUIRED: ['signup', 'notifications'],
    ALLOWED_LANGUAGES: ['en', 'am'],
    CRON_SECRET_KEY: 'cron-secret-key',
    APP_REQUIRED_KV : ['stripe-publishable-key', 'google-place-api-key', 'google-web-client-id'],
    HEADER_KEY: {
        LANGUAGE: 'language'
    },
    MATRIX_TYPE: {
        EVENT_COUNT: 'events_count',
        TOTAL_SOLD: 'total_sold',
        SOLD_AMOUNT: 'sold_amount',
        FAVORITE_COUNT: 'favorite_count',
        USD_AMOUNT: 'usd_amount',
        BIR_AMOUNT: 'birr_amount',
    },
    AGGREGATION_PROCESS: {
        DASHBOARD_MATRIX_TYPE: {
            EVENT: {
                matrixProcessType: 'event_platform_matrix',
                method: 'getDashboardEventCount',
                lastProcessedIdType: 'event_id',
                matrixType: 'events_count'
            },
            ORGANIZER: {
                matrixProcessType: 'organizer_platform_matrix',
                method: 'getDashboardOrganizerCount',
                lastProcessedIdType: 'organizer_id',
                matrixType: 'organizers_count'
            },
            CUSTOMER: {
                matrixProcessType: 'customer_platform_matrix',
                method: 'getDashboardCustomerCount',
                lastProcessedIdType: 'customer_id',
                matrixType: 'customers_count'
            }
        },
        EVENT_MATRIX_TYPE: {
            MATRIX_NAME: 'event_matrix',
            LAST_PROCESSED_ID_TYPE: 'booking_id'
        },
        ORGANIZATION_MATRIX_TYPE: {
            ORGANIZATION: 'organization_matrix',
            LAST_PROCESSED_ID_TYPE: {
                EVENT: 'event_id',
                BOOKING: 'booking_id'
            }
        }
    }
};
export default commonConstants;
