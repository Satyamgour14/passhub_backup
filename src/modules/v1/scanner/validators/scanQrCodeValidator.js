
import validateSchema from '~/utils/validate';

const schema = {
    type: "object",
    properties: {},
    required: ["secret_code"], //set required paramenter
    additionalProperties: true,
}

export const scanQrCodeValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    if (isValid.status === false) {
        // Return response 
        return res.status(isValid.status_code).json(isValid.error);
    }

    next();
}