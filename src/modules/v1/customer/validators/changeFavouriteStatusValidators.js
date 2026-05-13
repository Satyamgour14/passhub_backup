import isSchemaValid from '~/utils/validate'

const schema = {
    type: "object",
    properties: {
        object_type: {
            type: "number",
            enum: [ 1, 2 ],
            errorMessage: {
                type: "AJV_OBJECT_TYPE_ERROR",
                enum: "AJV_OBJECT_TYPE_REQUIRED"
            }
        },
        action_type: {
            type: "number",
            enum: [ 0, 1 ],
            errorMessage: {
                type: "AJV_ACTION_TYPE_ERROR",
                enum: "AJV_ACTION_TYPE_REQUIRED"
            }
        },
    },
    required: ["object_id", "object_type", "action_type"], //set required paramenter
    additionalProperties: true,
}

// create event field validation 
export const changeFavouriteStatusValidators = function (req, res, next) {


    const isValid = isSchemaValid(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }

    next();
}
