import validateSchema from '~/utils/validate'

// create schema for request opt api
const schema = {
    type: "object",
    properties: {},
    required: ["old_password", "new_password"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}

// login field validation 
export const changePassValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (isValid.status == false) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}