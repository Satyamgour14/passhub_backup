import validateSchema from '~/utils/validate'
import commonConstants from '~/constants/commonConstants';

const schema = {
    type: "object",
    properties: {
        email: {
            type: 'string',
            format: "email",
            errorMessage: {
                format: 'AJV_EMAIL_FORMAT',
            },
        },
        role: {
            type: "integer",
            enum: [commonConstants.ADMIN_ROLE.RELEASE_FUND, commonConstants.ADMIN_ROLE.FULL_ACCESS]
        }
    },
    required: ["name","email", "role"], //set required paramenter
    additionalProperties: true,
}

export const addAdminUserValidator = function (req, res, next) {
    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}