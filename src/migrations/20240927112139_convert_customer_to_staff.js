/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS convert_customer_to_staff`)
    .then(() => {
        return knex.raw(`
            CREATE PROCEDURE convert_customer_to_staff( 
                IN userId BIGINT,
                IN organizationId BIGINT,
                IN userType INT,
                IN address VARCHAR(300), 
                IN latitude DECIMAL(10,6), 
                IN longitude DECIMAL(10,6), 
                IN city VARCHAR(100), 
                IN state VARCHAR(100), 
                IN stateCode VARCHAR(10), 
                IN country VARCHAR(50), 
                IN postalCode VARCHAR(10), 
                IN phoneCountryCode VARCHAR(5),
                IN phoneDialCode VARCHAR(10), 
                IN phoneNumber VARCHAR(20), 
                IN bio VARCHAR(1000), 
                IN uniqueRecordId VARCHAR(255),
                OUT successFlag INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
            BEGIN

            DECLARE EXIT HANDLER FOR SQLEXCEPTION
            BEGIN
                SET successFlag = 0;
                ROLLBACK;
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'CUSTOMER_STAFF_CONVERTION_FAILED';
            END;

            -- Start the transaction
            START TRANSACTION;

            UPDATE users SET
                user_type = userType, 
                organization_id = organizationId,
                address = address, 
                latitude = latitude, 
                longitude = longitude, 
                city = city,
                state = state,
                state_code = stateCode,
                country = country,
                postal_code = postalCode,
                phone_country_code = phoneCountryCode,
                phone_dial_code = phoneDialCode, 
                phone_number = phoneNumber, 
                bio = bio
            WHERE id = userId;


            -- Update member user id in staff table
            UPDATE organizer_staff_members 
            SET member_user_id = userId 
            WHERE unique_record_id = uniqueRecordId;

            SET successFlag = 1;

            -- Commit the transaction
            COMMIT;
        END`)})
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE convert_customer_to_staff`);
};
