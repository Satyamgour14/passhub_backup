import isSchemaValid from '~/utils/validate';
import commonConstants from '~/constants/commonConstants';

// create schema for edit ticket status API
const schema = {
    type: "object",
    properties: {
        status:{
            type: "integer",
            enum: [
                commonConstants.TICKET.STATUS.NOT_AVAILABLE,
                commonConstants.TICKET.STATUS.AVAILABLE
            ],
            errorMessage:{
                type: "AJV_TICKET_STATUS_TYPE_ERROR",
                enum: "AJV_TICKET_STATUS_INVALID_ERROR"
            }
        }
    },
    required: ["status"], //set required paramenter
    additionalProperties: true,
}


// create event field validation 
export const editTicketStatusValidator = function(req, res, next) {

    const isValid = isSchemaValid(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }

    next();
}