import validateSchema from '~/utils/validate'

const schema = {
    type: "object",
    required: ["rowKey", "createdAt"],
    additionalProperties: true,
}

// validation for update-notification-read-status API
export const notificationReadValidator = function (req, res, next) {
    const isValid = validateSchema(req, schema);
    if (!isValid.status) {
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}