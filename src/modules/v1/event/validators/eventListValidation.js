import isSchemaValid from '~/utils/validate';
import commonConstants from '~/constants/commonConstants';

// create schema for event list api
const schema = {
    type: "object",
    properties: {
        fetchEventType:{
            type: "integer",
            enum: [
                commonConstants.EVENT.STATUS.DRAFT,
                commonConstants.EVENT.TYPE.UPCOMING,
                commonConstants.EVENT.TYPE.PAST,
                commonConstants.EVENT.TYPE.LIVE
            ], //0:draft, 1:upcoming, 2:past, 3:live
            errorMessage:{
                type: "AJV_EVENT_FETCH_TYPE_ERROR",
                enum: "AJV_EVENT_FETCH_TYPE_INVALID_ERROR"
            }
        }
    },
    required: ["page_no","fetchEventType"], //set required paramenter
    additionalProperties: true,
}

// create event field validation 
export const eventListValidation = function(req, res, next) {

    const isValid = isSchemaValid(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }

    next();
}
