/**
 * check ticket status is active before insert in the bookings table
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS create_user_booking`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE create_user_booking(
                IN bookingData JSON, 
                IN ticketData JSON, 
                IN oldBookingId BIGINT, 
                IN pendingTickets JSON, 
                OUT booking_id BIGINT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN
                DECLARE i INT DEFAULT 0;
                DECLARE j INT DEFAULT 0;
                DECLARE pendingTicketCount INT DEFAULT JSON_LENGTH(pendingTickets);
                DECLARE ticketCount INT DEFAULT JSON_LENGTH(ticketData);
                DECLARE remainingQuantity INT;
                DECLARE holdQuantity INT;
                DECLARE maxTicketPerPerson INT;
                DECLARE ticketStatus INT;
                DECLARE priceOfTicket FLOAT;
                DECLARE errorMessage VARCHAR(255) DEFAULT NULL;

                DECLARE EXIT HANDLER FOR SQLEXCEPTION
                BEGIN
                    ROLLBACK;
                    IF errorMessage IS NOT NULL THEN
                        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = errorMessage;
                    ELSE
                        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'TICKET_BOOKING_FAILED';
                        RESIGNAL;
                    END IF;
                END;

                START TRANSACTION;

                
                IF oldBookingId IS NOT NULL THEN
                    -- update ticket hold time
                    UPDATE users_bookings 
                    SET tickets_hold_from = JSON_UNQUOTE(JSON_EXTRACT(bookingData, '$.ticketsHoldFrom'))
                    WHERE users_bookings.booking_id = oldBookingId;
                    
                    -- delete current bookings for booking id
                    DELETE FROM bookings WHERE bookings.booking_id = oldBookingId;
                
                    WHILE j < pendingTicketCount DO
                        SET @oldEventId = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', j, '].event_id')));
                        SET @oldEventTicketTypeId = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', j, '].event_ticket_type_id')));
                        SET @oldTotalQuantity = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', j, '].total_quantity')));

                        -- locking row before subtract hold quantity
                        SELECT id 
                        FROM events_tickets 
                        WHERE events_tickets.id = @oldEventTicketTypeId 
                            AND events_tickets.event_id = @oldEventId
                        FOR UPDATE;

                        -- subtract the hold_quantity into events_tickets
                        UPDATE events_tickets
                        SET events_tickets.hold_quantity = (events_tickets.hold_quantity - @oldTotalQuantity) 
                        WHERE events_tickets.event_id = @oldEventId AND events_tickets.id = @oldEventTicketTypeId;

                        SET j = j + 1;
                    END WHILE;

                    SET booking_id = oldBookingId;
                ELSE   
                    
                    -- Extract booking data from JSON
                    SET @userId = JSON_UNQUOTE(JSON_EXTRACT(bookingData, '$.userId'));
                    SET @bookingStatus = JSON_UNQUOTE(JSON_EXTRACT(bookingData, '$.bookingStatus'));
                    SET @ticketsHoldFrom = JSON_UNQUOTE(JSON_EXTRACT(bookingData, '$.ticketsHoldFrom'));

                    INSERT INTO users_bookings (
                        user_id,
                        booking_status,
                        tickets_hold_from
                    )
                    VALUES (
                        @userId,
                        @bookingStatus,
                        @ticketsHoldFrom
                    );

                    -- Get the last inserted booking ID
                    SET booking_id = LAST_INSERT_ID();

                END IF;
                
                
                -- Insert into bookings
                WHILE i < ticketCount DO
                    -- Extract ticket details from JSON
                    SET @eventId = JSON_UNQUOTE(JSON_EXTRACT(ticketData, CONCAT('$[', i, '].eventId')));
                    SET @eventTicketTypeId = JSON_UNQUOTE(JSON_EXTRACT(ticketData, CONCAT('$[', i, '].eventTicketTypeId')));
                    SET @totalQuantity = JSON_UNQUOTE(JSON_EXTRACT(ticketData, CONCAT('$[', i, '].totalQuantity')));

                    -- Select the row from events_tickets with lock and check if the quantity is available
                    SELECT 
                        events_tickets.hold_quantity,
                        events_tickets.quantity - (events_tickets.booked_quantity + events_tickets.hold_quantity),
                        events_tickets.max_ticket_per_person,
                        events_tickets.price,
                        events_tickets.status
                    INTO holdQuantity, remainingQuantity, maxTicketPerPerson, priceOfTicket, ticketStatus
                    FROM events_tickets
                    WHERE events_tickets.id = @eventTicketTypeId
                    AND events_tickets.event_id = @eventId
                    FOR UPDATE;

                    -- Check if the available quantity is sufficient
                    IF (remainingQuantity < @totalQuantity) THEN
                        ROLLBACK;
                        SET errorMessage = 'REQUESTED_QUANTITY_EXCEED_REMAINING_QUANTITY';
                    END IF;


                    IF (maxTicketPerPerson < @totalQuantity) THEN
                        ROLLBACK;
                        SET errorMessage = 'TICKET_QUANTITY_GRATER_THAN_ALLOW_PER_PERSON_MAX_QUANTITY';
                    END IF;
                    
                    
                    IF ticketStatus = 0 THEN 
                    	ROLLBACK;
                        SET errorMessage = 'INACTIVE_TICKETS_STATUS';
                    END IF;

                    INSERT INTO bookings (
                        booking_id,
                        event_id,
                        event_ticket_type_id,
                        total_quantity,
                        price_of_ticket
                    )
                    VALUES (
                        booking_id,
                        @eventId,
                        @eventTicketTypeId,
                        @totalQuantity,
                        priceOfTicket
                    );

                    -- Update hold_quantity in events_tickets
                    UPDATE events_tickets
                    SET events_tickets.hold_quantity = holdQuantity + @totalQuantity
                    WHERE events_tickets.id = @eventTicketTypeId
                    AND events_tickets.event_id = @eventId;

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
    return knex.raw(`DROP PROCEDURE create_user_booking`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE create_user_booking(
                IN bookingData JSON, 
                IN ticketData JSON, 
                IN oldBookingId BIGINT, 
                IN pendingTickets JSON, 
                OUT booking_id BIGINT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN
                DECLARE i INT DEFAULT 0;
                DECLARE j INT DEFAULT 0;
                DECLARE pendingTicketCount INT DEFAULT JSON_LENGTH(pendingTickets);
                DECLARE ticketCount INT DEFAULT JSON_LENGTH(ticketData);
                DECLARE remainingQuantity INT;
                DECLARE holdQuantity INT;
                DECLARE maxTicketPerPerson INT;
                DECLARE ticketStatus INT;
                DECLARE priceOfTicket FLOAT;

                DECLARE EXIT HANDLER FOR SQLEXCEPTION
                BEGIN
                    ROLLBACK;
                    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error occurred during insertion. Transaction rolled back.';
                END;

                START TRANSACTION;

                
                IF oldBookingId IS NOT NULL THEN
                    -- update ticket hold time
                    UPDATE users_bookings 
                    SET tickets_hold_from = JSON_UNQUOTE(JSON_EXTRACT(bookingData, '$.ticketsHoldFrom'))
                    WHERE users_bookings.booking_id = oldBookingId;
                    
                    -- delete current bookings for booking id
                    DELETE FROM bookings WHERE bookings.booking_id = oldBookingId;
                
                    WHILE j < pendingTicketCount DO
                        SET @oldEventId = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', j, '].event_id')));
                        SET @oldEventTicketTypeId = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', j, '].event_ticket_type_id')));
                        SET @oldTotalQuantity = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', j, '].total_quantity')));

                        -- locking row before subtract hold quantity
                        SELECT id 
                        FROM events_tickets 
                        WHERE events_tickets.id = @oldEventTicketTypeId 
                            AND events_tickets.event_id = @oldEventId
                        FOR UPDATE;

                        -- subtract the hold_quantity into events_tickets
                        UPDATE events_tickets
                        SET events_tickets.hold_quantity = (events_tickets.hold_quantity - @oldTotalQuantity) 
                        WHERE events_tickets.event_id = @oldEventId AND events_tickets.id = @oldEventTicketTypeId;

                        SET j = j + 1;
                    END WHILE;

                    SET booking_id = oldBookingId;
                ELSE   
                    
                    -- Extract booking data from JSON
                    SET @userId = JSON_UNQUOTE(JSON_EXTRACT(bookingData, '$.userId'));
                    SET @bookingStatus = JSON_UNQUOTE(JSON_EXTRACT(bookingData, '$.bookingStatus'));
                    SET @ticketsHoldFrom = JSON_UNQUOTE(JSON_EXTRACT(bookingData, '$.ticketsHoldFrom'));

                    INSERT INTO users_bookings (
                        user_id,
                        booking_status,
                        tickets_hold_from
                    )
                    VALUES (
                        @userId,
                        @bookingStatus,
                        @ticketsHoldFrom
                    );

                    -- Get the last inserted booking ID
                    SET booking_id = LAST_INSERT_ID();

                END IF;
                
                
                -- Insert into bookings
                WHILE i < ticketCount DO
                    -- Extract ticket details from JSON
                    SET @eventId = JSON_UNQUOTE(JSON_EXTRACT(ticketData, CONCAT('$[', i, '].eventId')));
                    SET @eventTicketTypeId = JSON_UNQUOTE(JSON_EXTRACT(ticketData, CONCAT('$[', i, '].eventTicketTypeId')));
                    SET @totalQuantity = JSON_UNQUOTE(JSON_EXTRACT(ticketData, CONCAT('$[', i, '].totalQuantity')));

                    -- Select the row from events_tickets with lock and check if the quantity is available
                    SELECT 
                        events_tickets.hold_quantity,
                        events_tickets.quantity - (events_tickets.booked_quantity + events_tickets.hold_quantity),
                        events_tickets.max_ticket_per_person,
                        events_tickets.price,
                        events_tickets.status
                    INTO holdQuantity, remainingQuantity, maxTicketPerPerson, priceOfTicket, ticketStatus
                    FROM events_tickets
                    WHERE events_tickets.id = @eventTicketTypeId
                    AND events_tickets.event_id = @eventId
                    FOR UPDATE;

                    -- Check if the available quantity is sufficient
                    IF (remainingQuantity < @totalQuantity) OR (maxTicketPerPerson < @totalQuantity) OR ticketStatus = 0 THEN
                        ROLLBACK;
                        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient ticket quantity available. Transaction rolled back.';
                    END IF;

                    INSERT INTO bookings (
                        booking_id,
                        event_id,
                        event_ticket_type_id,
                        total_quantity,
                        price_of_ticket
                    )
                    VALUES (
                        booking_id,
                        @eventId,
                        @eventTicketTypeId,
                        @totalQuantity,
                        priceOfTicket
                    );

                    -- Update hold_quantity in events_tickets
                    UPDATE events_tickets
                    SET events_tickets.hold_quantity = holdQuantity + @totalQuantity
                    WHERE events_tickets.id = @eventTicketTypeId
                    AND events_tickets.event_id = @eventId;

                    SET i = i + 1;
                END WHILE;

                COMMIT;
            END`);
    });
};