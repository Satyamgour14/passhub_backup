import validateSchema from '~/utils/validate'

const commonSchema = {
    type: "object",
    properties: {
        email: {
            type: 'string',
            format: "email",
            errorMessage: {
                format: 'AJV_EMAIL_FORMAT',
            }
        },
    },
    required: ["unique_id", "name", "email", "password"], //set required paramenter
    additionalProperties: true,
}


const socialSignupSchema = {
    type: "object",
    properties: {
        social_type: {
            type: "integer",
            enum: [1, 2],//1:google 2:facebook
            errorMessage: {
                type: "AJV_SOCIAL_TYPE_ERROR",
                enum: "AJV_SOCIAL_TYPE_INVALID_ERROR"
            }
        }
    },
    required: ["social_type", "social_key"], //set required paramenter
    additionalProperties: true,
}

const socialEmailSchema = {
    type: "object",
    properties: {
        social_email: {
            type: "string",
            format: "email",
            errorMessage: {
                format: 'AJV_INVALID_SOCIAL_EMAIL_FORMAT',
            },
        }
    }
}

export const signupValidator = function (req, res, next) {

    if (req.body.social_key != undefined && req.body.social_type != undefined &&
        req.body.social_key != '' && req.body.social_type != '') {

        const isValid = validateSchema(req, socialSignupSchema);

        if (!isValid.status) {
            // return response
            return res.status(isValid.status_code).json(isValid.error);
        }

        if (!req.body.social_email) {

            const validEmail = validateSchema(req, socialEmailSchema);

            if (!validEmail.status) {
                // return response 
                return res.status(validEmail.status_code).json(validEmail.error);
            }
        }

    } else {
        const isValid = validateSchema(req, commonSchema);

        if (!isValid.status) {
            // return response
            return res.status(isValid.status_code).json(isValid.error);
        }
    }

    next();
}