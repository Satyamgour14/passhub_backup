import validateSchema from '~/utils/validate'

// create schema for request opt api
const schema = {
    type: "object",
    properties: {},
    required: ["verification_code","unique_record", "password"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// login field validation 
export const resetPasswordValidator = function(req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}