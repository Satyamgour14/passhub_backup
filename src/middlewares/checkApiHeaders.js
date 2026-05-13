require('dotenv').config();
import commonConstants from '~/constants/commonConstants';


/**
 * User authentication.
 *
 * @param  {Object} req Request.
 * @param  {Object} res Response.
 * @param  {Object} next Next request.
 */
const checkApiHeaders = async (req, res, next) => {

    const container = require('~/dependency'),
    azureKeyVault = container.resolve("AzureKeyVault"),
    commonHelpers = container.resolve("commonHelpers");

    // Extract the endpoint
    const apiEndPoint = req._parsedUrl.pathname.split('/').pop().toLowerCase();

    // get api key from azure KeyVault
    const api_key = await azureKeyVault.getKeyVaultValue(commonConstants.API_KEY);
    const missingHeadersArray = [];
    let headerMissing = false;

    // Define a set with the allowed API endpoints
    const deviceInfoRequiredInEndpoint = commonConstants.ENDPOINTS_WHERE_DEVICE_INFO_REQUIRED;
    if (deviceInfoRequiredInEndpoint.includes(apiEndPoint)) {

        const requiredHeaders = [
            { key: "device-id", message: "device id is missing." },
            { key: "device-type", message: "device type is missing." },
            { key: "device-token", message: "device token is missing." },
            { key: "api-key", message: "api access key is missing." }
        ];

        requiredHeaders.forEach(header => {
            if (!req.headers[header.key]) {
                headerMissing = true;
                missingHeadersArray.push(header.message);
            }
        });

        // token required in refreshtoken api
        if (apiEndPoint === 'refreshtoken') {

            const refreshToken = req.headers["refresh-token"];
            if (!refreshToken) {
                headerMissing = true;
                missingHeadersArray.push('refresh token is missing.')
            }
        }

        if (headerMissing) {
            const responseObj = {
                "code": commonHelpers.getResponseCode('MISSING_HEADERS'),
                "errors": missingHeadersArray
            };
            return res.status(400).json(responseObj);
        }

        const apiAccessKey = req.headers["api-key"],
            deviceType = parseInt(req.headers["device-type"]);


        // Check device type
        if (deviceType !== commonConstants.DEVICE_TYPE.ANDROID && deviceType !== commonConstants.DEVICE_TYPE.IOS && deviceType !== commonConstants.DEVICE_TYPE.WEBSITE) {
            const responseObj = { "code": commonHelpers.getResponseCode('INVALID_DEVICE_TYPE') };
            return res.status(400).json(responseObj);
        }

        // check api access key
        if (api_key != apiAccessKey) {
            const responseObj = { "code": commonHelpers.getResponseCode('INVALID_API_KEY') };
            return res.status(401).json(responseObj);
        }
    } else {
        // Variable declaration
        const apiAccessKey = req.headers["api-key"];

        // check header
        if (apiAccessKey === undefined || apiAccessKey === "") {
            const responseObj = {
                "code": commonHelpers.getResponseCode('MISSING_HEADERS'),
                "errors": ["api access key is missing."]
            };
            return res.status(400).json(responseObj);
        }

        // check api access key
        if (api_key != apiAccessKey) {
            const responseObj = { "code": commonHelpers.getResponseCode('INVALID_API_KEY') };
            return res.status(401).json(responseObj);
        }
    }

    const endpointsWhereLanguageRequired = commonConstants.ENDPOINTS_WHERE_LANGUAGE_REQUIRED;
    if (endpointsWhereLanguageRequired.includes(apiEndPoint)) {
        const language = req.headers["language"];
        if (!language) {
            headerMissing = true;
            missingHeadersArray.push('language is missing.');
        }else {
            const allowedLanguages = commonConstants.ALLOWED_LANGUAGES;
            if (!allowedLanguages.includes(req.headers["language"])) {
                headerMissing = true;
                missingHeadersArray.push('selected language not allowed.');
            }
        }

        if (headerMissing) {
            const responseObj = {
                "code": commonHelpers.getResponseCode('MISSING_HEADERS'),
                "errors": missingHeadersArray
            };
            return res.status(400).json(responseObj);
        }
    }

    next();

};

module.exports = checkApiHeaders;