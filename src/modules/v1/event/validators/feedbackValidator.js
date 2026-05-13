import isSchemaValid from '~/utils/validate'

// create schema for edit event details API
const schema = {
    type: "object",
    properties: {},
    required: ["comment"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// create event field validation 
export const feedbackValidator = function(req, res, next) {

    const isValid = isSchemaValid(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}