/**
 * save event's countryCode and stateCode
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS create_event`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE create_event(
                IN eventData JSON, 
                IN ticketsArray JSON,
                OUT event_id INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        DECLARE i INT DEFAULT 0;
        DECLARE maxRows INT DEFAULT JSON_LENGTH(ticketsArray);

        DECLARE EXIT HANDLER FOR SQLEXCEPTION
        BEGIN
            ROLLBACK;
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error occurred during insertion. Transaction rolled back.';
        END;

        START TRANSACTION;

        INSERT INTO events (
            organization_id,
            organizer_id,
            event_name,
            description,
            cover_image,
            currency_id,
            time_zone,
            start_date,
            end_date,
            start_at,
            end_at,
            address,
            countryCode,
            stateCode,
            latitude,
            longitude,
            event_type,
            status,
            created_by,
            created_on
        )
        VALUES (
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.organizationId')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.organizerId')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.eventName')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.description')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.coverImage')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.currencyId')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.timeZone')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.startDate')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.endDate')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.startAt')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.endAt')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.address')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.countryCode')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.stateCode')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.latitude')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.longitude')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.eventType')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.status')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.createdBy')),
            JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.createdOn'))
        );

        -- Get the last inserted event ID
        SET event_id = LAST_INSERT_ID();

        -- Insert into tickets table associated with the event
        WHILE i < maxRows DO
        INSERT INTO events_tickets (
            event_id,
            ticket_type,
            price,
            description,
            quantity,
            max_ticket_per_person
        )
        VALUES (
            event_id,
            JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].ticket_type'))),
            JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].price'))),
            JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].ticket_description'))),
            JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].quantity'))),
            JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].max_ticket_per_person')))
        );

        SET i = i + 1;
        END WHILE;

        COMMIT;

    END`);
    });

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE create_event`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE create_event(
            IN eventData JSON, 
            IN ticketsArray JSON,
            OUT event_id INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
    BEGIN
    
    DECLARE i INT DEFAULT 0;
    DECLARE maxRows INT DEFAULT JSON_LENGTH(ticketsArray);

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error occurred during insertion. Transaction rolled back.';
    END;

    START TRANSACTION;

    INSERT INTO events (
        organization_id,
        organizer_id,
        event_name,
        description,
        cover_image,
        currency_id,
        time_zone,
        start_date,
        end_date,
        start_at,
        end_at,
        address,
        latitude,
        longitude,
        event_type,
        status,
        created_by,
        created_on
    )
    VALUES (
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.organizationId')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.organizerId')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.eventName')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.description')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.coverImage')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.currencyId')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.timeZone')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.startDate')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.endDate')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.startAt')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.endAt')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.address')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.latitude')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.longitude')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.eventType')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.status')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.createdBy')),
        JSON_UNQUOTE(JSON_EXTRACT(eventData, '$.createdOn'))
    );

    -- Get the last inserted event ID
    SET event_id = LAST_INSERT_ID();

    -- Insert into tickets table associated with the event
    WHILE i < maxRows DO
    INSERT INTO events_tickets (
        event_id,
        ticket_type,
        price,
        description,
        quantity,
        max_ticket_per_person
    )
    VALUES (
        event_id,
        JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].ticket_type'))),
        JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].price'))),
        JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].ticket_description'))),
        JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].quantity'))),
        JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].max_ticket_per_person')))
    );

    SET i = i + 1;
    END WHILE;

    COMMIT;

END`);
});
};