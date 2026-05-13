import { StatusCodes } from "http-status-codes";
import Jwt from "jsonwebtoken";
import commonConstants from "~/constants/commonConstants";
import BaseModel from '~/models/BaseModel';

const NodeCache = require("node-cache");
const cache = new NodeCache({ stdTTL: process.env.AUTHORIZE_CACHE_EXPIRE_SECONDS });
global.jwtVerifyTokenCacheInstance = cache; // Expose the cache instance globally

class jwtVerifyToken extends BaseModel {

    constructor({ commonHelpers, AzureKeyVault }) {
        super();
        this.commonHelpers = commonHelpers;
        this.azureKeyVault = AzureKeyVault;
    }

    async verifyToken(req, res, next) {
        /*get jwt token from requet*/
        const token = req.body.token || req.query.token || req.headers["access-token"];

        /*set error message when token key not found*/
        if (!token) {
            return await this.commonHelpers.getErrorResponse(res, StatusCodes.FORBIDDEN, 'ACCESS_TOKEN_REQUIRED');
        }

        try {
            // get jwt to secret key from azure
            const secretKey = await this.azureKeyVault.getKeyVaultValue(commonConstants.JWT_SECRET_KEY);

            //verify token and add user key in response
            const decoded = Jwt.verify(token, secretKey);
            
            
            if (!decoded.device_id) {
                return await this.commonHelpers.getErrorResponse(res, StatusCodes.UNAUTHORIZED, 'INVALID_TOKEN');
            }

            if (decoded.user_id) {

                // return response if app type not set in token
                if (!decoded.app_type) {
                    return await this.commonHelpers.getErrorResponse(res, StatusCodes.UNAUTHORIZED, 'INVALID_TOKEN');
                }
    
                const cacheKey = `${decoded.device_id}_${decoded.app_type}`;
    
                // Fetch user detail from chache
                let isDeviceIdExist = cache.get(cacheKey);
                
                if (!isDeviceIdExist) {
                    // Fetch user detail from DB if not exist in cache
                    isDeviceIdExist = await this.fetchUserDeviceId(decoded.device_id, decoded.app_type);

                    // setting the user details in cache 
                    cache.set(cacheKey, isDeviceIdExist)
                }
    
                if (!isDeviceIdExist) {
                    return await this.commonHelpers.getErrorResponse(res, StatusCodes.UNAUTHORIZED, 'INVALID_TOKEN')
                }
    
                // fetch device id from DB for API users.
                decoded.user_id = await this.commonHelpers.decrypt(decoded.user_id);
    
                if (decoded.organization_id) {
                    decoded.organization_id = await this.commonHelpers.decrypt(decoded.organization_id)
                }
    
            } else if (decoded.admin_id) {
                // fetch device id from DB for ADMIN users.
                decoded.admin_id = await this.commonHelpers.decrypt(decoded.admin_id);
                const isDeviceIdExist = await this.fetchAdminDeviceId(decoded.admin_id);
                if (!isDeviceIdExist.device_id) {
                    return await this.commonHelpers.getErrorResponse(res, StatusCodes.UNAUTHORIZED, 'INVALID_TOKEN')
                }
    
            } else {
                // return response for invalid token
                return await this.commonHelpers.getErrorResponse(res, StatusCodes.UNAUTHORIZED, 'INVALID_TOKEN')
            }

            // set user data in request data
            req.user = decoded;

        } catch (error) {
            
            // return error message when token not valid
            return await this.commonHelpers.getErrorResponse(res, StatusCodes.UNAUTHORIZED, 'INVALID_TOKEN')
        }

        return next();
    }


}

module.exports = jwtVerifyToken;