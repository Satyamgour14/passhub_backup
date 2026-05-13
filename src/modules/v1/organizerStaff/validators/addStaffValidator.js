import validateSchema from '~/utils/validate';

const schema = {
    type: "object",
    properties: {
        email: {
            type: "string",
            format: "email",
            errorMessage: {
                format: 'AJV_EMAIL_FORMAT',
            },
        },
        user_role: {
            type: "integer",
            enum: [1, 2, 3], //1:scanner_user, 2:event_manager, 3:organizer
            errorMessage: {
                type: "AJV_STAFF_ROLE_TYPE_ERROR",
                enum: "AJV_INVALID_STAFF_ROLE_ERROR"
            }
        }
    },
    required: ["name", "email", "user_role"],
    additionalProperties: true,
}

export const addStaffValidator = function (req, res, next) {
    const isValidStatus = validateSchema(req, schema);
    if (!isValidStatus.status) {
        return res.status(isValidStatus.status_code).json(isValidStatus.error);
    }

    next();
}