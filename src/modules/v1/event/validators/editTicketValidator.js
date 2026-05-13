import isSchemaValid from '~/utils/validate'

// create schema for edit ticket details API
const schema = {
    type: "object",
    properties: {},
    required: ["ticket_type", "price", "quantity", "max_ticket_per_person","description"], //set required paramenter
    additionalProperties: true,
}

export const editTicketValidator = function(req, res, next) {
    
    const isValid = isSchemaValid(req, schema);
    //check if isValid status false
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}