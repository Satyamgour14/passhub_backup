import validateSchema from '~/utils/validate'

// create schema for tickets list
const schema = {
    type: "object",
    properties: {
        fetchTicketType: {
            type: "integer",
            enum: [1,2,3], //1:all, 2: upcoming 3: past
            errorMessage:{
                type: "AJV_FETCH_TICKET_TYPE_ERROR",
                enum: "INVALID_FETCH_TICKET_TYPE"
            }
        },
    },
    required: ["fetchTicketType"], //set required paramenter
    additionalProperties: true,
}

// create event field validation 
export const ticketListValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }

    next();
}
