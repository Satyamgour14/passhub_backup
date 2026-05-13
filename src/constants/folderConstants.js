require('dotenv').config();
const folderConstants = {
    CUSTOMER: {
        PROFILE: "customer-profile-picture",
        PROFILE_PICTURE_PATH: process.env.AZURE_BLOB_URL ? `${ process.env.AZURE_BLOB_URL }/customer-profile-picture/` : null,
        TICKET_QR: "customer-tickets"
    },
    ORGANIZER: {
        PROFILE: "organizer-profile-picture",
        PROFILE_PICTURE_PATH: process.env.AZURE_BLOB_URL ? `${ process.env.AZURE_BLOB_URL }/organizer-profile-picture/` : null,
        GALLERY: "organizer-gallery-images",
        GALLERY_PATH: process.env.AZURE_BLOB_URL ? `${ process.env.AZURE_BLOB_URL }/organizer-gallery-images/` : null,
        EVENT_COVER_UPLOAD: "organizer-event-cover-images",
        EVENT_COVER_PATH: process.env.AZURE_BLOB_URL ? `${ process.env.AZURE_BLOB_URL }/organizer-event-cover-images/` : null,
    },
    DEFAULT: {
        USERS_DEFAULT_IMAGE: process.env.ASSETS_URL_BASE ? `${ process.env.ASSETS_URL_BASE }/image/default_user.png` : null,
        ADMIN_DEFAULT_IMAGE: process.env.ASSETS_URL_BASE ? `${ process.env.ASSETS_URL_BASE }/image/admin.jpeg` : null,
        ADMIN_PROFILE_PATH: process.env.ASSETS_URL_BASE ? `${ process.env.ASSETS_URL_BASE }/images/` : null,
    },
    CSS_FILE_PATH: process.env.ASSETS_URL_BASE ? `${ process.env.ASSETS_URL_BASE }/src/public/css/` : null,

    ADMIN_STAFF: {
        PROFILE: "admin-staff-images",
        PROFILE_PICTURE_PATH: process.env.AZURE_BLOB_URL ? `${ process.env.AZURE_BLOB_URL }/admin-staff-images/` : null,
    },
    CONTENT:{
        TERMS_AND_CONDITIONS: `${process.env.ASSETS_URL_BASE}/v1/terms-and-conditions`,
        PRIVACY_POLICY: `${process.env.ASSETS_URL_BASE}/v1/privacy-policy`,
        ABOUT_US: `${process.env.ASSETS_URL_BASE}/v1/about-us`
    }
};
export default folderConstants;
