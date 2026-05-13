import validateSchema from '~/utils/validate'

// create schema for request opt api
const schema = {
    type: "object",
    properties: {},
    required: ["title","description"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}

// supportValidator field validation 
export const supportValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (isValid.status == false) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}