import validateSchema from '~/utils/validate'

const schema = {
    type: "object",
    required: ["address", "latitude", "longitude", "city", "state", "state_code", "country", "postal_code"],
    additionalProperties: true,
}

// create update customer fields validation 
export const updateCustomerLocationValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    if (!isValid.status) {
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}