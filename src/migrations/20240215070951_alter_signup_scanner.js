/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS signup_scanner`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE signup_scanner(
            IN userData JSON,
            OUT return_id INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN

        INSERT INTO users (
            organization_id,
            user_type,
            email, 
            password, 
            first_name, 
            last_name, 
            user_image_relative_path, 
            signup_type, 
            device_id, 
            device_token, 
            device_type, 
            created_at
            ) 
            VALUES (
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.organization_id')),
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.user_type')),
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.email')),
                CASE 
                    WHEN JSON_UNQUOTE(JSON_EXTRACT(userData, '$.password')) = 'null' THEN NULL
                    ELSE JSON_UNQUOTE(JSON_EXTRACT(userData, '$.password'))
                END,
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.first_name')),
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.last_name')),
                CASE 
                    WHEN JSON_UNQUOTE(JSON_EXTRACT(userData, '$.user_image_relative_path')) = 'null' THEN NULL
                    ELSE JSON_UNQUOTE(JSON_EXTRACT(userData, '$.user_image_relative_path'))
                END,
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.signup_type')),
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.device_id')),
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.device_token')),
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.device_type')),
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.created_at'))
            );

            SET return_id = LAST_INSERT_ID();
        
        END`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE signup_scanner`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE signup_scanner(
            IN userData JSON,
            OUT return_id INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN

        INSERT INTO users (
            user_type,
            email, 
            password, 
            first_name, 
            last_name, 
            user_image_relative_path, 
            signup_type, 
            device_id, 
            device_token, 
            device_type, 
            created_at
            ) 
            VALUES (
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.user_type')),
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.email')),
                CASE 
                    WHEN JSON_UNQUOTE(JSON_EXTRACT(userData, '$.password')) = 'null' THEN NULL
                    ELSE JSON_UNQUOTE(JSON_EXTRACT(userData, '$.password'))
                END,
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.first_name')),
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.last_name')),
                CASE 
                    WHEN JSON_UNQUOTE(JSON_EXTRACT(userData, '$.user_image_relative_path')) = 'null' THEN NULL
                    ELSE JSON_UNQUOTE(JSON_EXTRACT(userData, '$.user_image_relative_path'))
                END,
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.signup_type')),
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.device_id')),
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.device_token')),
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.device_type')),
                JSON_UNQUOTE(JSON_EXTRACT(userData, '$.created_at'))
            );

            SET return_id = LAST_INSERT_ID();
        
        END`);
        })
};
