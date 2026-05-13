import validateSchema from '~/utils/validate'

// create schema for tickets list
const schema = {
    type: "object",


    properties: {

        email: {
            type: "string",
            format: "email",
            errorMessage: {
                format: 'AJV_EMAIL_FORMAT',
            },
        }
    },
    
    required: ["bookingId","ticketIds","email", "startDate", "endDate", "startAt", "endAt"], //set required paramenter
    additionalProperties: true,
}

// create event field validation 
export const shareTicketValidator = function (req, res, next) {
    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}
