import validateSchema from '~/utils/validate';

const OrganizerSchema = {
    type: "object",
    properties: {},
    required: ["first_name", "last_name", "email", "phone_dial_code", "phone_number", "organization_name", "bio", "delete_gallery_img_id", "address", "city", "state", "state_code", "country", "postal_code", "latitude", "longitude"], //set required paramenter
    additionalProperties: true,
};

export const organizerEditProfileValidator = function (req, res, next) {
    let isValid = validateSchema(req, OrganizerSchema);
    if (!isValid.status) {
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}