import validateSchema from '~/utils/validate';
import commonConstants from '~/constants/commonConstants';

const schema = {
    type: "object",
    properties: {
        payment_method: {
            type: "integer",
            enum: [0, 1], //0:free event, 1:stripe
            errorMessage: {
                type: "AJV_PAYMENT_METHOD_TYPE_ERROR",
                enum: "AJV_INVALID_PAYMENT_METHOD"
            }
        }
    },
    required: ["event_id", "payment_method", "booking_id"], //set required paramenter
    additionalProperties: true,
}

const schemaPaymentMethodStripe = {
    type: "object",
    properties: {},
    required: ["payment_token"], //set required paramenter
    additionalProperties: true,
}

// create event field validation 
export const confirmBookingValidator = function (req, res, next) {


    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }

    if (req.body.payment_method === commonConstants.PAYMENT_METHOD.STRIPE) {
        const isValid = validateSchema(req, schemaPaymentMethodStripe);
        //check if isvalid status false return validation response
        if (!isValid.status) {
            // return response 
            return res.status(isValid.status_code).json(isValid.error);
        }
    }

    next();
}
