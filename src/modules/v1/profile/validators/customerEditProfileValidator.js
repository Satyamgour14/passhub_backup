import validateSchema from '~/utils/validate';

const customerSchema = {
    type: "object",
    properties: {},
    required: ["first_name", "last_name", "email"],
    additionalProperties: true,
};

export const customerEditProfileValidator = function (req, res, next) {
    let isValid = validateSchema(req, customerSchema);

    if (!isValid.status) {
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}