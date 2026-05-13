import validateSchema from '~/utils/validate'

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
    required: ["event_id", "tickets", "payment_method"], //set required paramenter
    additionalProperties: true,
}


// create event field validation 
export const addTicketValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }

    next();
}
