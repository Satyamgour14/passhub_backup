import validateSchema from '~/utils/validate'

const schema = {
    type: "object",
    properties: {},
    required: ["page_no"],
    additionalProperties: true,
}

export const staffListValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    if (!isValid.status) {
        return res.status(isValid.status_code).json(isValid.error);
    }

    next();
}