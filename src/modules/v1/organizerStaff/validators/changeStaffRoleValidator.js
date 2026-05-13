import validateSchema from '~/utils/validate';

const schema = {
    type: "object",
    properties: {
        user_role: {
            type: "integer",
            enum: [1, 2, 3], //1:scanner_user, 2:event_manager, 3:organizer
            errorMessage: {
                type: "AJV_STAFF_ROLE_TYPE_ERROR",
                enum: "AJV_INVALID_STAFF_ROLE_ERROR"
            }
        }
    },
    required: ["user_role"], //set required paramenter
    additionalProperties: true,
}

// create event field validation 
export const changeStaffRoleValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    if (!isValid.status) {
        return res.status(isValid.status_code).json(isValid.error);
    }

    next();
}