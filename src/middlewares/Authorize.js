import { StatusCodes } from 'http-status-codes';
import commonConstants from '~/constants/commonConstants';
import BaseModel from '~/models/BaseModel';
const baseModelObj = new BaseModel();

const NodeCache = require("node-cache");
const cache = new NodeCache({ stdTTL: process.env.AUTHORIZE_CACHE_EXPIRE_SECONDS });

class Authorize {
    constructor({ commonHelpers }) {
        this.commonHelpers = commonHelpers;

        // Bind methods to the class instance
        this.authorizeOrganizer = this.authorizeOrganizer.bind(this);
        this.authorizeScanner = this.authorizeScanner.bind(this);
        this.authorizeCustomer = this.authorizeCustomer.bind(this);
    }

    // Fetch user data from cache or DB
    async fetchUserData(userId) {
        const cacheKey = `userData_${userId}`;
        let result = cache.get(cacheKey);
        
        if (!result) {
            result = await baseModelObj.isValidUser(userId);
            cache.set(cacheKey, result);
        }
        return result;
    }

    // Check user account active and delete status
    async validateUserStatus(userData, res) {
        if (userData.status === commonConstants.STATUS.INACTIVE) {
            return await this.commonHelpers.getErrorResponse(res, StatusCodes.BAD_REQUEST, 'INACTIVE_USER');
        } else if (userData.is_deleted === commonConstants.STATUS.DELETED) {
            return await this.commonHelpers.getErrorResponse(res, StatusCodes.BAD_REQUEST, 'USER_ACCOUNT_DELETED');
        }
        return null;
    }

    // Validate user type and organization
    async validateUserType(res, requestUser, userData, validationOptions) {
        const { appType, organizationCheck } = validationOptions;

        if (requestUser.app_type !== appType) {
            return await this.commonHelpers.getErrorResponse(res, StatusCodes.FORBIDDEN, 'UNAUTHORIZED_ACCESS');
        }

        if (organizationCheck && requestUser.organization_id !== userData.organization_id) {
            return await this.commonHelpers.getErrorResponse(res, StatusCodes.FORBIDDEN, 'UNAUTHORIZED_ACCESS');
        }

        return null;
    }

    // Generalized user authorization method
    async authorizeUser(req, res, next, validationOptions) {
        const userData = await this.fetchUserData(req.user.user_id);

        const userStatusError = await this.validateUserStatus(userData, res);
        if (userStatusError) return userStatusError;

        const userTypeError = await this.validateUserType(res, req.user, userData, validationOptions);
        if (userTypeError) return userTypeError;

        next();
    }

    async authorizeOrganizer(req, res, next) {
        return this.authorizeUser(req, res, next, {
            appType: commonConstants.USER_TYPE.ORGANIZER,
            organizationCheck: true,
        });
    }

    async authorizeScanner(req, res, next) {
        return this.authorizeUser(req, res, next, {
            appType: commonConstants.USER_TYPE.SCANNER,
            organizationCheck: true,
        });
    }

    async authorizeCustomer(req, res, next) {
        return this.authorizeUser(req, res, next, {
            appType: commonConstants.USER_TYPE.CUSTOMER,
            organizationCheck: false,
        });
    }

    authorizeAdmin(allowedRoles = []) {
        return (req, res, next) => {
            try {

                if (!req.user || !req.user.admin || !req.user.admin_id || !req.user.role) {
                    return this.commonHelpers.getErrorResponse(res, StatusCodes.FORBIDDEN, 'UNAUTHORIZED_ACCESS');
                }

                if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
                    return this.commonHelpers.getErrorResponse(res, StatusCodes.FORBIDDEN, 'UNAUTHORIZED_ACCESS');
                }

                next();
            } catch (error) {
                return this.commonHelpers.getErrorResponse(res, StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
            }
        };
    }

}

// Exporting the Authorize class
module.exports = Authorize;