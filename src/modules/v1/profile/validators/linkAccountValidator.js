import validateSchema from '~/utils/validate';

const schema = {
    type: "object",
    properties: {},
    required: ["social_type", "social_key"],
    additionalProperties: true,
}

// Schema for social email validation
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

export const linkAccountValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    if (isValid.status === false) {
        return res.status(isValid.status_code).json(isValid.error);
    }

    if (req.body.social_email) {
        const validEmail = validateSchema(req, socialEmailSchema);
        if (!validEmail.status) {
            return res.status(validEmail.status_code).json(validEmail.error);
        }
    }

    next();
}