import validateSchema from '~/utils/validate';
import commonConstants from '~/constants/commonConstants';

const schema = {
    type: "object",
    properties: {
        payment_method: {
            type: "integer",
            enum: [1, 2], //1:stripe, 2:chapa
            errorMessage: {
                type: "AJV_PAYMENT_METHOD_TYPE_ERROR",
                enum: "AJV_INVALID_PAYMENT_METHOD"
            }
        }
    },
    required: ["payment_method", "booking_id"], //set required paramenter
    additionalProperties: true,
}

const stripeMethodSchema = {
    type: "object",
    properties: {},
    required: ["payment_source_id"],
    additionalProperties: true,
}

// create event field validation 
export const createIntentValidator = function (req, res, next) {


    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }

    // If payment mathod is stripe validat source id
    if (req.body.payment_method === commonConstants.PAYMENT_METHOD.STRIPE) {

        const isValid = validateSchema(req, stripeMethodSchema);
        //check if isvalid status false return validation response
        if (!isValid.status) {
            // return response 
            return res.status(isValid.status_code).json(isValid.error);
        }
    }

    next();
}
