/**
 * store processingFeeBreakdown in serviceFee, taxOnServiceFee, gatewayProcessingFee column users_transactions
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS insert_transaction_and_user_tickets_and_update_booking`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE insert_transaction_and_user_tickets_and_update_booking(
                IN transactionData JSON, 
                IN ticketsArray JSON, 
                IN pendingTickets JSON, 
                IN bookingId BIGINT, 
                OUT transactionId BIGINT

            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
        BEGIN
        
        DECLARE i INT DEFAULT 0;
        DECLARE j INT DEFAULT 0;
        DECLARE ticketCount INT DEFAULT JSON_LENGTH(ticketsArray);
        DECLARE pendingTicketsCount INT DEFAULT JSON_LENGTH(pendingTickets);
        DECLARE bookedQuantity INT;
        DECLARE holdQuantity INT;

        DECLARE EXIT HANDLER FOR SQLEXCEPTION
        BEGIN
            ROLLBACK;
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error occurred during insertion in users transaction and conform booking. Transaction rolled back.';
        END;

        START TRANSACTION;

        INSERT INTO users_transactions (
            user_id,
            transaction_type,
            amount,
            processing_fee,
            taxes,
            total_amount,
            transaction_datetime,
            payment_method,
            payment_status,
            transation_key,
            serviceFee,
            taxOnServiceFee,
            gatewayProcessingFee
        )
        VALUES (
            JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.userId')),
            JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.transactionType')),
            JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.amount')),
            JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.processingFee')),
            JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.taxes')),
            JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.totalAmount')),
            JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.transactionDatetime')),
            JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.paymentMethod')),
            JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.paymentStatus')),
            CASE
                WHEN JSON_EXTRACT(transactionData, '$.transationKey') = '' THEN NULL
                ELSE JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.transationKey'))
            END,
            JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.serviceFee')),
            JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.taxOnServiceFee')),
            JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.gatewayProcessingFee'))
            
        );

        -- Get the last inserted booking ID
        SET transactionId = LAST_INSERT_ID();

        -- update users booking pending to confirm
        UPDATE users_bookings
        SET
            transaction_id = transactionId,
            booked_at = JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.transactionDatetime')),
            booking_status = 1,
            tickets_hold_from = NULL
        WHERE
            booking_id = bookingId;


        -- insert tickets in users_tickets
        WHILE i < ticketCount DO    

            INSERT INTO users_tickets(
                booked_by,
                booking_id,
                is_shared,
                shared_to_email,
                qr_code_filename,
                shared_at,
                event_id,
                event_ticket_type_id
            )
            VALUES(
                JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].bookedBy'))),
                bookingId,
                JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].isShared'))),
                
                CASE
                    WHEN JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].sharedToEmail')) = '' THEN NULL
                    ELSE JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].sharedToEmail')))
                END,

                JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].qrCodeFilename'))),

                CASE
                    WHEN JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].sharedAt')) = '' THEN NULL
                    ELSE JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].sharedAt')))
                END,

                JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].eventId'))),
                JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].eventTicketTypeId')))
            );


            SET i = i + 1;
        END WHILE;
    

    -- loop for holded tickets from bookings table
    WHILE j < pendingTicketsCount DO
    	SET @eventId = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', j, '].eventId')));
        SET @eventTicketTypeId = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', j, '].eventTicketTypeId')));
        SET @totalQuantity = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', j, '].totalQuantity')));
        
        -- lock the rows using FOR UPDATE
        SELECT 
        	events_tickets.booked_quantity, 
            events_tickets.hold_quantity 
        INTO bookedQuantity, holdQuantity
        FROM events_tickets 
        WHERE events_tickets.id = @eventTicketTypeId 
        AND events_tickets.event_id = @eventId
        FOR UPDATE;
        
        -- substract the hold quantity and add the booked quantity
        UPDATE events_tickets
        SET 
        	events_tickets.booked_quantity = bookedQuantity + @totalQuantity,
            events_tickets.hold_quantity = holdQuantity - @totalQuantity
        WHERE events_tickets.id = @eventTicketTypeId
        AND events_tickets.event_id = @eventId;
        
        SET j = j + 1;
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
    return knex.raw(`DROP PROCEDURE insert_transaction_and_user_tickets_and_update_booking`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE insert_transaction_and_user_tickets_and_update_booking(
            IN transactionData JSON, 
            IN ticketsArray JSON, 
            IN pendingTickets JSON, 
            IN bookingId BIGINT, 
            OUT transactionId BIGINT

        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
    BEGIN
    
    DECLARE i INT DEFAULT 0;
    DECLARE j INT DEFAULT 0;
    DECLARE ticketCount INT DEFAULT JSON_LENGTH(ticketsArray);
    DECLARE pendingTicketsCount INT DEFAULT JSON_LENGTH(pendingTickets);
    DECLARE bookedQuantity INT;
    DECLARE holdQuantity INT;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error occurred during insertion in users transaction and conform booking. Transaction rolled back.';
    END;

    START TRANSACTION;

    INSERT INTO users_transactions (
        user_id,
        transaction_type,
        amount,
        processing_fee,
        taxes,
        total_amount,
        transaction_datetime,
        payment_method,
        payment_status,
        transation_key,
        processingFeeBreakdown
    )
    VALUES (
        JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.userId')),
        JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.transactionType')),
        JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.amount')),
        JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.processingFee')),
        JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.taxes')),
        JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.totalAmount')),
        JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.transactionDatetime')),
        JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.paymentMethod')),
        JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.paymentStatus')),
        CASE
            WHEN JSON_EXTRACT(transactionData, '$.transationKey') = '' THEN NULL
            ELSE JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.transationKey'))
        END,
        JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.processingFeeBreakdown'))
        
    );

    -- Get the last inserted booking ID
    SET transactionId = LAST_INSERT_ID();

    -- update users booking pending to confirm
    UPDATE users_bookings
    SET
        transaction_id = transactionId,
        booked_at = JSON_UNQUOTE(JSON_EXTRACT(transactionData, '$.transactionDatetime')),
        booking_status = 1,
        tickets_hold_from = NULL
    WHERE
        booking_id = bookingId;


    -- insert tickets in users_tickets
    WHILE i < ticketCount DO    

        INSERT INTO users_tickets(
            booked_by,
            booking_id,
            is_shared,
            shared_to_email,
            qr_code_filename,
            shared_at,
            event_id,
            event_ticket_type_id
        )
        VALUES(
            JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].bookedBy'))),
            bookingId,
            JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].isShared'))),
            
            CASE
                WHEN JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].sharedToEmail')) = '' THEN NULL
                ELSE JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].sharedToEmail')))
            END,

            JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].qrCodeFilename'))),

            CASE
                WHEN JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].sharedAt')) = '' THEN NULL
                ELSE JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].sharedAt')))
            END,

            JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].eventId'))),
            JSON_UNQUOTE(JSON_EXTRACT(ticketsArray, CONCAT('$[', i, '].eventTicketTypeId')))
        );


        SET i = i + 1;
    END WHILE;


-- loop for holded tickets from bookings table
WHILE j < pendingTicketsCount DO
    SET @eventId = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', j, '].eventId')));
    SET @eventTicketTypeId = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', j, '].eventTicketTypeId')));
    SET @totalQuantity = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', j, '].totalQuantity')));
    
    -- lock the rows using FOR UPDATE
    SELECT 
        events_tickets.booked_quantity, 
        events_tickets.hold_quantity 
    INTO bookedQuantity, holdQuantity
    FROM events_tickets 
    WHERE events_tickets.id = @eventTicketTypeId 
    AND events_tickets.event_id = @eventId
    FOR UPDATE;
    
    -- substract the hold quantity and add the booked quantity
    UPDATE events_tickets
    SET 
        events_tickets.booked_quantity = bookedQuantity + @totalQuantity,
        events_tickets.hold_quantity = holdQuantity - @totalQuantity
    WHERE events_tickets.id = @eventTicketTypeId
    AND events_tickets.event_id = @eventId;
    
    SET j = j + 1;
END WHILE;

COMMIT;

END`);
    });
};
