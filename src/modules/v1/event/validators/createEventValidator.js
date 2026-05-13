import isSchemaValid from '~/utils/validate';
import commonConstants from '~/constants/commonConstants';


// create schema for create event API
const schema = {
    type: "object",
    properties: {
        event_type:{
            type: "integer",
            enum: [
                commonConstants.EVENT.TYPE.PAID,
                commonConstants.EVENT.TYPE.FREE
            ], //0:free, 1:paid
            errorMessage:{
                type: "AJV_EVENT_TYPE_TYPE_ERROR",
                enum: "AJV_EVENT_TYPE_INVALID_ERROR"
            }
        },
        status:{
            type: "integer",
            enum: [
                commonConstants.EVENT.STATUS.DRAFT,
                commonConstants.EVENT.STATUS.PUBLISHED
            ], //0:drafted, 1:published
            errorMessage:{
                type: "AJV_EVENT_STATUS_TYPE_ERROR",
                enum: "AJV_EVENT_STATUS_INVALID_ERROR"
            }
        }
        
    },
    required: ["event_name","start_date","end_date","start_at","end_at","address", "countryCode", "stateCode","latitude","longitude","description","event_type","status","tickets", "currency_id","time_zone"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// create event field validation 
export const createEventValidator = function(req, res, next) {

    const isValid = isSchemaValid(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}